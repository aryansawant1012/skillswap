import jwt from 'jsonwebtoken';
import { Response, CookieOptions } from 'express';
import { ENV } from '../config/env.js';
import { UserRole } from '../models/User.js';

export interface TokenPayload {
  userId: string;
  role: UserRole;
  email: string;
}

export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, ENV.JWT_ACCESS_SECRET, {
    expiresIn: '15m',
  });
};

export const generateRefreshToken = (payload: { userId: string }): string => {
  return jwt.sign(payload, ENV.JWT_REFRESH_SECRET, {
    expiresIn: '7d',
  });
};

export const verifyAccessToken = (token: string): TokenPayload => {
  return jwt.verify(token, ENV.JWT_ACCESS_SECRET) as TokenPayload;
};

export const verifyRefreshToken = (token: string): { userId: string } => {
  return jwt.verify(token, ENV.JWT_REFRESH_SECRET) as { userId: string };
};

export const REFRESH_COOKIE_NAME = 'skillswap_refresh';

const isHttpsProduction = () =>
  ENV.NODE_ENV === 'production' && ENV.CLIENT_URL.startsWith('https://');

export const getRefreshCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: isHttpsProduction(),
  sameSite: isHttpsProduction() ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
});

export const setRefreshCookie = (res: Response, refreshToken: string): void => {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());
};

export const clearRefreshCookie = (res: Response): void => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: isHttpsProduction(),
    sameSite: isHttpsProduction() ? 'none' : 'lax',
    path: '/',
  });
};
