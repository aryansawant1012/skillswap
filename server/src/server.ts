import http from 'http';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { ENV } from './config/env.js';
import { Server as SocketIOServer } from 'socket.io';
import { verifyAccessToken } from './utils/jwt.js';
import { User } from './models/User.js';
import { Conversation } from './models/Conversation.js';
import { Session } from './models/Session.js';

const getAllowedOrigins = (): string[] => {
  const origins = [ENV.CLIENT_URL];
  if (ENV.NODE_ENV !== 'production') {
    origins.push('http://localhost:5173', 'http://127.0.0.1:5173');
  }
  return Array.from(new Set(origins.filter(Boolean)));
};

const parseCookieToken = (cookieHeader?: string): string | undefined => {
  if (!cookieHeader) return undefined;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const [k, ...v] = part.trim().split('=');
    if (k === 'skillswap_access') {
      return decodeURIComponent(v.join('='));
    }
  }
  return undefined;
};

const startServer = async () => {
  // Connect to MongoDB
  await connectDB();

  const app = createApp();
  const httpServer = http.createServer(app);

  // Initialize Socket.IO
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: getAllowedOrigins(),
      credentials: true,
      methods: ['GET', 'POST'],
    },
  });

  // Authenticate every Socket.IO connection via JWT
  io.use(async (socket, next) => {
    try {
      const authToken =
        (socket.handshake.auth?.token as string | undefined) ||
        (typeof socket.handshake.headers.authorization === 'string' &&
        socket.handshake.headers.authorization.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.substring(7)
          : undefined) ||
        parseCookieToken(socket.handshake.headers.cookie);

      if (!authToken) {
        return next(new Error('Authentication required'));
      }

      const payload = verifyAccessToken(authToken);
      const user = await User.findById(payload.userId).select('_id name avatar role status');
      if (!user || user.status === 'suspended') {
        return next(new Error('Unauthorized or suspended account'));
      }

      socket.data.userId = user._id.toString();
      socket.data.userName = user.name;
      socket.data.avatar = user.avatar;
      socket.data.role = user.role;
      next();
    } catch {
      next(new Error('Invalid or expired socket authentication token'));
    }
  });

  // Track online users: userId -> socketId
  const onlineUsers = new Map<string, string>();

  io.on('connection', (socket) => {
    const authenticatedUserId: string = socket.data.userId;
    const authenticatedUserName: string = socket.data.userName;
    const authenticatedAvatar: string | undefined = socket.data.avatar;
    const authenticatedRole: string = socket.data.role;

    console.log(`[Socket.IO] Authenticated client connected: ${authenticatedUserId} (${socket.id})`);

    // Bind user to their own verified room immediately
    onlineUsers.set(authenticatedUserId, socket.id);
    socket.join(authenticatedUserId);
    io.emit('online_users_updated', Array.from(onlineUsers.keys()));

    // Keep backward-compatible event but never trust client-supplied userId
    socket.on('user_connected', () => {
      onlineUsers.set(authenticatedUserId, socket.id);
      socket.join(authenticatedUserId);
      io.emit('online_users_updated', Array.from(onlineUsers.keys()));
    });

    const isConversationMember = async (conversationId: string): Promise<boolean> => {
      if (!conversationId || !mongoose.Types.ObjectId.isValid(conversationId)) return false;
      const conv = await Conversation.findById(conversationId).select('participants');
      if (!conv) return false;
      return conv.participants.some((p) => p.toString() === authenticatedUserId);
    };

    const isSessionParticipant = async (sessionId: string): Promise<boolean> => {
      if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) return false;
      const session = await Session.findById(sessionId).select('mentor learner');
      if (!session) return false;
      return (
        authenticatedRole === 'admin' ||
        session.mentor.toString() === authenticatedUserId ||
        session.learner.toString() === authenticatedUserId
      );
    };

    socket.on('join_conversation', async (conversationId: string) => {
      if (await isConversationMember(conversationId)) {
        socket.join(conversationId);
        console.log(`[Socket.IO] User ${authenticatedUserId} joined conversation: ${conversationId}`);
      }
    });

    socket.on('leave_conversation', (conversationId: string) => {
      socket.leave(conversationId);
    });

    socket.on('typing_start', ({ conversationId }) => {
      if (socket.rooms.has(conversationId)) {
        socket.to(conversationId).emit('user_typing', {
          conversationId,
          userId: authenticatedUserId,
          userName: authenticatedUserName,
        });
      }
    });

    socket.on('typing_stop', ({ conversationId }) => {
      if (socket.rooms.has(conversationId)) {
        socket.to(conversationId).emit('user_stopped_typing', {
          conversationId,
          userId: authenticatedUserId,
        });
      }
    });

    /* =========================================================
     * WebRTC Audio / Video Signaling Handlers
     * ========================================================= */
    socket.on('call_user', ({ userToCall, signalData }) => {
      if (!userToCall) return;
      console.log(`[WebRTC] Call initiated from ${authenticatedUserName} (${authenticatedUserId}) to ${userToCall}`);
      io.to(userToCall).emit('incoming_call', {
        signal: signalData,
        from: authenticatedUserId,
        fromName: authenticatedUserName,
        avatar: authenticatedAvatar,
      });
    });

    socket.on('answer_call', ({ to, signal }) => {
      if (!to) return;
      io.to(to).emit('call_accepted', signal);
    });

    socket.on('ice_candidate', ({ to, candidate }) => {
      if (!to) return;
      io.to(to).emit('receive_ice_candidate', candidate);
    });

    socket.on('end_call', ({ to }) => {
      if (!to) return;
      io.to(to).emit('call_ended');
    });

    /* =========================================================
     * Interactive Collaborative Classroom Handlers
     * ========================================================= */
    socket.on('join_classroom', async (sessionId: string) => {
      if (!(await isSessionParticipant(sessionId))) return;
      const room = `classroom_${sessionId}`;
      socket.join(room);
      console.log(`[Classroom] User ${authenticatedUserId} joined ${room}`);
      socket.to(room).emit('classroom:peer_joined', { socketId: socket.id });
    });

    socket.on('leave_classroom', (sessionId: string) => {
      const room = `classroom_${sessionId}`;
      socket.leave(room);
      socket.to(room).emit('classroom:peer_left', { socketId: socket.id });
    });

    socket.on('classroom:code_update', ({ sessionId, code, language }) => {
      const room = `classroom_${sessionId}`;
      if (socket.rooms.has(room)) {
        socket.to(room).emit('classroom:code_sync', { code, language });
      }
    });

    socket.on('classroom:draw', ({ sessionId, drawData }) => {
      const room = `classroom_${sessionId}`;
      if (socket.rooms.has(room)) {
        socket.to(room).emit('classroom:draw_sync', drawData);
      }
    });

    socket.on('classroom:clear_canvas', ({ sessionId }) => {
      const room = `classroom_${sessionId}`;
      if (socket.rooms.has(room)) {
        socket.to(room).emit('classroom:clear_canvas_sync');
      }
    });

    socket.on('classroom:notes_update', ({ sessionId, notes }) => {
      const room = `classroom_${sessionId}`;
      if (socket.rooms.has(room)) {
        socket.to(room).emit('classroom:notes_sync', { notes });
      }
    });

    socket.on('disconnect', () => {
      if (onlineUsers.get(authenticatedUserId) === socket.id) {
        onlineUsers.delete(authenticatedUserId);
        io.emit('online_users_updated', Array.from(onlineUsers.keys()));
        console.log(`[Socket.IO] User disconnected: ${authenticatedUserId}`);
      }
    });
  });

  // Store io on app instance for controllers/services to emit events
  app.set('io', io);

  const server = httpServer.listen(ENV.PORT, () => {
    console.log(`
=====================================================
🚀 SkillSwap Server successfully running!
📡 URL: http://localhost:${ENV.PORT}
🌱 Environment: ${ENV.NODE_ENV}
🔌 WebSocket Server: Active
=====================================================
    `);
  });

  // Graceful shutdown handling
  const shutdown = () => {
    console.log('\n[Server] Gracefully shutting down...');
    server.close(() => {
      console.log('[Server] HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

startServer().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
