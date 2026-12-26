import mongoose from 'mongoose';
import { ENV } from './env.js';

export const connectDB = async (): Promise<void> => {
  const LOCAL_URI = 'mongodb://127.0.0.1:27017/skillswap_db';
  const targetUri = ENV.MONGODB_URI;

  try {
    const conn = await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
    });
    console.log(`[MongoDB] Connected successfully to: ${conn.connection.host}/${conn.connection.name}`);
    return;
  } catch (primaryError: any) {
    console.warn(`[MongoDB] Primary connection to ${targetUri.split('@')[1] || targetUri} failed: ${primaryError.message}`);
    if (targetUri !== LOCAL_URI) {
      console.log(`[MongoDB] Attempting fallback to local MongoDB: ${LOCAL_URI}`);
      try {
        const localConn = await mongoose.connect(LOCAL_URI, {
          serverSelectionTimeoutMS: 5000,
          connectTimeoutMS: 5000,
        });
        console.log(`[MongoDB] Connected successfully to local database: ${localConn.connection.host}/${localConn.connection.name}`);
        return;
      } catch (localError: any) {
        console.error('[MongoDB] Local fallback connection also failed:', localError.message);
      }
    }
    throw primaryError;
  }
};

mongoose.connection.on('disconnected', () => {
  console.warn('[MongoDB] Disconnected. Attempting reconnection...');
});

mongoose.connection.on('error', (err) => {
  console.error('[MongoDB] Connection runtime error:', err);
});
