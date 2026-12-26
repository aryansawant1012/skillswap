import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { ENV } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { sendSuccess } from './utils/apiResponse.js';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import skillRoutes from './routes/skill.routes.js';
import availabilityRoutes from './routes/availability.routes.js';
import walletRoutes from './routes/wallet.routes.js';
import sessionRoutes from './routes/session.routes.js';
import chatRoutes from './routes/chat.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import gamificationRoutes from './routes/gamification.routes.js';
import reviewRoutes from './routes/review.routes.js';
import resourceRoutes from './routes/resource.routes.js';
import forumRoutes from './routes/forum.routes.js';
import aiRoutes from './routes/ai.routes.js';
import adminRoutes from './routes/admin.routes.js';
import certificateRoutes from './routes/certificate.routes.js';
import workshopRoutes from './routes/workshop.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import interviewRoutes from './routes/interview.routes.js';
import circleRoutes from './routes/circle.routes.js';
import assessmentRoutes from './routes/assessment.routes.js';

export const createApp = (): Express => {
  const app = express();

  // Security Middleware
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));

  // CORS Configuration
  const allowedOrigins = Array.from(
    new Set(
      ENV.NODE_ENV === 'production'
        ? [ENV.CLIENT_URL]
        : [ENV.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173']
    )
  ).filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  // Rate Limiting
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests from this IP, please try again later.' },
  });
  app.use('/api', generalLimiter);

  // Body Parsing (preserve rawBody for HMAC webhook signature verification)
  app.use(
    express.json({
      limit: '10mb',
      verify: (req: Request & { rawBody?: Buffer }, _res, buf) => {
        if (req.originalUrl?.includes('/webhook/')) {
          req.rawBody = Buffer.from(buf);
        }
      },
    })
  );
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // Logging
  if (ENV.NODE_ENV !== 'test') {
    app.use(morgan(ENV.NODE_ENV === 'development' ? 'dev' : 'combined'));
  }

  // Health Check Endpoint
  app.get('/api/health', (req: Request, res: Response) => {
    sendSuccess(res, {
      status: 'healthy',
      service: 'SkillSwap API Gateway',
      environment: ENV.NODE_ENV,
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    }, 'SkillSwap API is operational');
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/skills', skillRoutes);
  app.use('/api/availability', availabilityRoutes);
  app.use('/api/wallet', walletRoutes);
  app.use('/api/sessions', sessionRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/gamification', gamificationRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/resources', resourceRoutes);
  app.use('/api/forum', forumRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/certificates', certificateRoutes);
  app.use('/api/workshops', workshopRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/interview', interviewRoutes);
  app.use('/api/circles', circleRoutes);
  app.use('/api/assessments', assessmentRoutes);

  // Base API index
  app.get('/api', (req: Request, res: Response) => {
    sendSuccess(res, {
      name: 'SkillSwap Core API Gateway',
      version: 'v1.0.0',
      status: 'online',
    }, 'Welcome to SkillSwap API');
  });

  // 404 Route Catcher
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: `API endpoint ${req.method} ${req.originalUrl} not found`,
    });
  });

  // Global Centralized Error Handler
  app.use(errorHandler);

  return app;
};
