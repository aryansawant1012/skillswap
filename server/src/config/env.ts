import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

const candidatePaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), 'server', '.env'),
  path.resolve(process.cwd(), '..', '.env'),
];

for (const envPath of candidatePaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

const isProd = process.env.NODE_ENV === 'production';

const requireEnv = (name: string, devFallback: string): string => {
  const val = process.env[name];
  if (val && val.trim().length > 0) return val;
  if (isProd) {
    throw new Error(`[ENV] Missing required production environment variable: ${name}`);
  }
  console.warn(`[ENV] Warning: ${name} is not set. Using insecure development fallback.`);
  return devFallback;
};

export const ENV = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/skillswap_db',
  JWT_ACCESS_SECRET: requireEnv('JWT_ACCESS_SECRET', 'skillswap_dev_access_secret_2026'),
  JWT_REFRESH_SECRET: requireEnv('JWT_REFRESH_SECRET', 'skillswap_dev_refresh_secret_2026'),
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  AI_INTERNAL_SECRET: requireEnv('AI_INTERNAL_SECRET', 'skillswap_dev_ai_internal_secret'),
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || 'aryan-ed59d',
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
};
