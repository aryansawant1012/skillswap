import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { getStoredAccessToken } from '../api/client';

export interface IncomingCallData {
  from: string;
  fromName: string;
  avatar?: string;
  signal: any;
}

interface SocketContextType {
  socket: Socket | null;
  onlineUsers: string[];
  incomingCall: IncomingCallData | null;
  isInCall: boolean;
  activeCallPeer: { id: string; name: string; avatar?: string } | null;
  startCall: (targetUserId: string, targetUserName: string, targetUserAvatar?: string) => Promise<void>;
  answerCall: () => void;
  rejectCall: () => void;
  endCall: () => void;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  // WebRTC Call States
  const [incomingCall, setIncomingCall] = useState<IncomingCallData | null>(null);
  const [isInCall, setIsInCall] = useState(false);
  const [activeCallPeer, setActiveCallPeer] = useState<{ id: string; name: string; avatar?: string } | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const targetUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const token = getStoredAccessToken();
    const newSocket = io(window.location.origin, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
      auth: { token },
    });

    newSocket.on('connect', () => {
      newSocket.emit('user_connected', user._id);
    });

    newSocket.on('online_users_updated', (users: string[]) => {
      setOnlineUsers(users);
    });

    // WebRTC Signaling Handlers
    newSocket.on('incoming_call', (data: IncomingCallData) => {
      setIncomingCall(data);
    });

    newSocket.on('call_accepted', async (signal) => {
      if (peerConnectionRef.current && signal) {
        try {
          await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(signal));
        } catch (e) {
          console.error('[WebRTC] Error setting remote description:', e);
        }
      }
    });

    newSocket.on('receive_ice_candidate', async (candidate) => {
      if (peerConnectionRef.current && candidate) {
        try {
          await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (e) {
          console.error('[WebRTC] Error adding ICE candidate:', e);
        }
      }
    });

    newSocket.on('call_ended', () => {
      cleanUpCall();
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  const cleanUpCall = () => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    setRemoteStream(null);
    setIsInCall(false);
    setIncomingCall(null);
    setActiveCallPeer(null);
    targetUserRef.current = null;
  };

  const getMediaStream = async (): Promise<MediaStream> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
      return stream;
    } catch {
      // Fallback: create empty media stream / canvas for devices without camera/mic access
      console.warn('[WebRTC] MediaDevices unavailable or permission denied; using virtual stream fallback');
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(0, 0, 640, 480);
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px sans-serif';
        ctx.fillText('SkillSwap Video Room', 200, 240);
      }
      const stream = (canvas as any).captureStream ? (canvas as any).captureStream(30) : new MediaStream();
      setLocalStream(stream);
      return stream;
    }
  };

  const initPeerConnection = (peerUserId: string, stream: MediaStream): RTCPeerConnection => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    });

    // Add local tracks to peer connection
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));

    // Handle remote tracks
    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        setRemoteStream(event.streams[0]);
      }
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit('ice_candidate', {
          to: peerUserId,
          candidate: event.candidate,
        });
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  };

  const startCall = async (targetUserId: string, targetUserName: string, targetUserAvatar?: string) => {
    if (!socket || !user) return;
    targetUserRef.current = targetUserId;
    setActiveCallPeer({ id: targetUserId, name: targetUserName, avatar: targetUserAvatar });
    setIsInCall(true);

    const stream = await getMediaStream();
    const pc = initPeerConnection(targetUserId, stream);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    socket.emit('call_user', {
      userToCall: targetUserId,
      signalData: offer,
      from: user._id,
      fromName: user.name,
      avatar: user.avatar,
    });
  };

  const answerCall = async () => {
    if (!incomingCall || !socket || !user) return;

    targetUserRef.current = incomingCall.from;
    setActiveCallPeer({
      id: incomingCall.from,
      name: incomingCall.fromName,
      avatar: incomingCall.avatar,
    });
    setIsInCall(true);

    const stream = await getMediaStream();
    const pc = initPeerConnection(incomingCall.from, stream);

    await pc.setRemoteDescription(new RTCSessionDescription(incomingCall.signal));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    socket.emit('answer_call', {
      to: incomingCall.from,
      signal: answer,
    });

    setIncomingCall(null);
  };

  const rejectCall = () => {
    if (incomingCall && socket) {
      socket.emit('end_call', { to: incomingCall.from });
    }
    setIncomingCall(null);
  };

  const endCall = () => {
    if (targetUserRef.current && socket) {
      socket.emit('end_call', { to: targetUserRef.current });
    }
    cleanUpCall();
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUsers,
        incomingCall,
        isInCall,
        activeCallPeer,
        startCall,
        answerCall,
        rejectCall,
        endCall,
        localStream,
        remoteStream,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
