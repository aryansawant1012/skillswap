import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import axios from 'axios';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User.js';
import { ENV } from '../config/env.js';
import { Wallet } from '../models/Wallet.js';
import { CreditTransaction } from '../models/CreditTransaction.js';
import {
  registerSchema,
  loginSchema,
} from '../validators/auth.validator.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
  REFRESH_COOKIE_NAME,
} from '../utils/jwt.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

// Format safe user payload (omit sensitive hashes)
const formatUserPayload = (user: IUser) => {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    headline: user.headline,
    bio: user.bio,
    location: user.location,
    languages: user.languages,
    skillsOffered: user.skillsOffered,
    skillsWanted: user.skillsWanted,
    education: user.education,
    experience: user.experience,
    portfolioUrl: user.portfolioUrl,
    githubUrl: user.githubUrl,
    linkedinUrl: user.linkedinUrl,
    ratingAvg: user.ratingAvg,
    ratingCount: user.ratingCount,
    hoursTaught: user.hoursTaught,
    hoursLearned: user.hoursLearned,
    sessionsCompleted: user.sessionsCompleted,
    isVerified: user.isVerified,
    status: user.status,
    createdAt: user.createdAt,
  };
};

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = registerSchema.parse(req.body);

    // Check existing email
    const existingUser = await User.findOne({ email: validatedData.email });
    if (existingUser) {
      throw ApiError.conflict('An account with this email address already exists.');
    }

    // Create User
    const user = new User({
      name: validatedData.name,
      email: validatedData.email,
      password: validatedData.password,
      role: validatedData.role,
      headline: validatedData.headline || (validatedData.role === 'mentor' ? 'Passionate Mentor & Teacher' : 'Curious Learner'),
      bio: validatedData.bio || '',
      skillsOffered: validatedData.skillsOffered || [],
      skillsWanted: validatedData.skillsWanted || [],
    });

    await user.save();

    // Create 1-to-1 Wallet with 50 welcome credits
    const initialBonus = 50;
    const wallet = new Wallet({
      user: user._id,
      balance: initialBonus,
      earnedTotal: initialBonus,
      spentTotal: 0,
      pendingEscrow: 0,
    });
    await wallet.save();

    // Record welcome bonus transaction
    const tx = new CreditTransaction({
      wallet: wallet._id,
      user: user._id,
      type: 'welcome_bonus',
      amount: initialBonus,
      balanceAfter: initialBonus,
      status: 'completed',
      description: 'Welcome bonus of 50 credits granted for joining SkillSwap!',
    });
    await tx.save();

    // Generate JWT tokens
    const accessToken = generateAccessToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    const refreshToken = generateRefreshToken({
      userId: user._id.toString(),
    });

    // Hash and store refresh token on user
    const salt = await bcrypt.genSalt(10);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, salt);
    user.lastLogin = new Date();
    await user.save();

    // Set HTTP-only refresh cookie
    setRefreshCookie(res, refreshToken);

    sendSuccess(
      res,
      {
        user: formatUserPayload(user),
        accessToken,
        wallet: {
          balance: wallet.balance,
          earnedTotal: wallet.earnedTotal,
          spentTotal: wallet.spentTotal,
          pendingEscrow: wallet.pendingEscrow,
        },
      },
      'Welcome to SkillSwap! 50 welcome credits have been deposited to your wallet.',
      201
    );
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const user = await User.findOne({ email: validatedData.email }).select(
      '+password +refreshTokenHash'
    );

    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    const isMatch = await user.comparePassword(validatedData.password);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    if (user.status === 'suspended') {
      throw ApiError.forbidden('Your account is currently suspended. Please contact support.');
    }

    // Get or initialize wallet
    let wallet = await Wallet.findOne({ user: user._id });
    if (!wallet) {
      wallet = await Wallet.create({
        user: user._id,
        balance: 50,
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    const refreshToken = generateRefreshToken({
      userId: user._id.toString(),
    });

    const salt = await bcrypt.genSalt(10);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, salt);
    user.lastLogin = new Date();
    await user.save();

    setRefreshCookie(res, refreshToken);

    sendSuccess(
      res,
      {
        user: formatUserPayload(user),
        accessToken,
        wallet: {
          balance: wallet.balance,
          earnedTotal: wallet.earnedTotal,
          spentTotal: wallet.spentTotal,
          pendingEscrow: wallet.pendingEscrow,
        },
      },
      'Logged in successfully'
    );
  } catch (error) {
    next(error);
  }
};

export const refresh = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const refreshToken =
      req.cookies?.[REFRESH_COOKIE_NAME] || req.body?.refreshToken;

    if (!refreshToken) {
      throw ApiError.unauthorized('Refresh token is required');
    }

    let decoded: { userId: string };
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }

    const user = await User.findById(decoded.userId).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash) {
      throw ApiError.unauthorized('User not found or logged out');
    }

    const isMatch = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid refresh token');
    }

    // Rotate tokens
    const newAccessToken = generateAccessToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    const newRefreshToken = generateRefreshToken({
      userId: user._id.toString(),
    });

    const salt = await bcrypt.genSalt(10);
    user.refreshTokenHash = await bcrypt.hash(newRefreshToken, salt);
    await user.save();

    setRefreshCookie(res, newRefreshToken);

    const wallet = await Wallet.findOne({ user: user._id });

    sendSuccess(res, {
      accessToken: newAccessToken,
      user: formatUserPayload(user),
      walletBalance: wallet?.balance ?? 0,
    }, 'Session refreshed');
  } catch (error) {
    next(error);
  }
};

export const logout = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (req.user) {
      req.user.refreshTokenHash = undefined;
      await req.user.save();
    }

    clearRefreshCookie(res);

    sendSuccess(res, null, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized();
    }

    const wallet = await Wallet.findOne({ user: req.user._id });

    sendSuccess(
      res,
      {
        user: formatUserPayload(req.user),
        wallet: wallet
          ? {
              balance: wallet.balance,
              earnedTotal: wallet.earnedTotal,
              spentTotal: wallet.spentTotal,
              pendingEscrow: wallet.pendingEscrow,
            }
          : { balance: 0, earnedTotal: 0, spentTotal: 0, pendingEscrow: 0 },
      },
      'User profile fetched'
    );
  } catch (error) {
    next(error);
  }
};

interface FirebasePublicCertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

let certCache: FirebasePublicCertCache = { certs: {}, expiresAt: 0 };

const getFirebasePublicCerts = async (): Promise<Record<string, string>> => {
  if (Date.now() < certCache.expiresAt && Object.keys(certCache.certs).length > 0) {
    return certCache.certs;
  }
  const resp = await axios.get<Record<string, string>>(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
    { timeout: 5000 }
  );
  const cacheControl = String(resp.headers['cache-control'] || '');
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSec = maxAgeMatch ? parseInt(maxAgeMatch[1], 10) : 3600;
  certCache = {
    certs: resp.data,
    expiresAt: Date.now() + maxAgeSec * 1000,
  };
  return certCache.certs;
};

const verifyFirebaseIdToken = async (idToken: string): Promise<{
  email: string;
  name?: string;
  picture?: string;
  email_verified?: boolean;
}> => {
  const decodedHeader = jwt.decode(idToken, { complete: true });
  const kid = decodedHeader?.header?.kid;
  if (!kid || decodedHeader?.header?.alg !== 'RS256') {
    throw ApiError.unauthorized('Invalid Google ID token header');
  }

  const certs = await getFirebasePublicCerts();
  const cert = certs[kid];
  if (!cert) {
    throw ApiError.unauthorized('Google signing certificate not found');
  }

  const projectId = ENV.FIREBASE_PROJECT_ID;
  const payload = jwt.verify(idToken, cert, {
    algorithms: ['RS256'],
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
  }) as {
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };

  if (!payload.email) {
    throw ApiError.unauthorized('Verified Google token does not contain an email address');
  }
  if (!payload.email_verified) {
    throw ApiError.forbidden('Google email address must be verified');
  }

  return {
    email: payload.email.toLowerCase().trim(),
    name: payload.name,
    picture: payload.picture,
    email_verified: payload.email_verified,
  };
};

export const googleAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { idToken, role = 'learner' } = req.body;

    if (!idToken || typeof idToken !== 'string') {
      throw ApiError.badRequest('Verified Firebase idToken is required for Google authentication');
    }

    const verified = await verifyFirebaseIdToken(idToken);
    const email = verified.email;
    const name = verified.name || email.split('@')[0];
    const avatar = verified.picture;

    let user = await User.findOne({ email });

    if (!user) {
      // Create new user account via verified Google identity
      const assignedRole = role === 'mentor' ? 'mentor' : 'learner';
      user = new User({
        name,
        email,
        role: assignedRole,
        avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
        isVerified: true,
        headline: assignedRole === 'mentor' ? 'Passionate Mentor & Teacher' : 'Curious Learner',
        bio: 'Joined SkillSwap community via Google.',
        skillsOffered: [],
        skillsWanted: [],
      });
      await user.save();

      // Create 1-to-1 Wallet with 50 welcome credits
      const initialBonus = 50;
      const wallet = new Wallet({
        user: user._id,
        balance: initialBonus,
        earnedTotal: initialBonus,
        spentTotal: 0,
        pendingEscrow: 0,
      });
      await wallet.save();

      // Record welcome bonus transaction
      const tx = new CreditTransaction({
        wallet: wallet._id,
        user: user._id,
        type: 'welcome_bonus',
        amount: initialBonus,
        balanceAfter: initialBonus,
        status: 'completed',
        description: 'Welcome bonus of 50 credits granted for joining SkillSwap via Google!',
      });
      await tx.save();
    }

    if (user.status === 'suspended') {
      throw ApiError.forbidden('Your account has been suspended. Please contact support.');
    }

    // Ensure wallet exists
    let wallet = await Wallet.findOne({ user: user._id });
    if (!wallet) {
      wallet = await Wallet.create({
        user: user._id,
        balance: 50,
        earnedTotal: 50,
        spentTotal: 0,
        pendingEscrow: 0,
      });
    }

    // Generate Tokens
    const accessToken = generateAccessToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user._id.toString(),
    });

    // Save hashed refresh token
    const salt = await bcrypt.genSalt(10);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, salt);
    user.lastLogin = new Date();
    await user.save();

    setRefreshCookie(res, refreshToken);

    sendSuccess(
      res,
      {
        user: formatUserPayload(user),
        wallet: {
          balance: wallet.balance,
          earnedTotal: wallet.earnedTotal,
          spentTotal: wallet.spentTotal,
          pendingEscrow: wallet.pendingEscrow,
        },
        accessToken,
      },
      'Google authentication successful'
    );
  } catch (error) {
    next(error);
  }
};

