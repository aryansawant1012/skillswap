import React, { useEffect, useRef, useState } from 'react';
import { useSocket } from '../../contexts/SocketContext';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  PhoneCall,
  Clock,
  Sparkles,
  Volume2,
  Maximize2
} from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';

export const WebRTCVideoCallModal: React.FC = () => {
  const {
    incomingCall,
    isInCall,
    activeCallPeer,
    answerCall,
    rejectCall,
    endCall,
    localStream,
    remoteStream,
  } = useSocket();

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoDisabled, setIsVideoDisabled] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  // Attach local stream to video element
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, isInCall]);

  // Attach remote stream to video element
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, isInCall]);

  // Duration timer
  useEffect(() => {
    if (!isInCall) {
      setCallDuration(0);
      return;
    }
    const interval = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isInCall]);

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoDisabled(!videoTrack.enabled);
      }
    }
  };

  return (
    <>
      {/* 1. Incoming Call Dialog */}
      {incomingCall && !isInCall && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className="w-80 rounded-3xl bg-slate-900/95 border border-brand-500/40 p-5 shadow-2xl backdrop-blur-xl text-white space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar name={incomingCall.fromName} src={incomingCall.avatar} size="lg" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold text-brand-400 uppercase tracking-wider">
                  Incoming Video Call
                </p>
                <h4 className="text-sm font-bold text-white">{incomingCall.fromName}</h4>
                <p className="text-[11px] text-slate-400">wants to start a 1-on-1 session</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={rejectCall}
                className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-rose-900/40 text-rose-400 text-xs font-semibold transition-colors"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={answerCall}
                className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/30 transition-all"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Accept</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Full-Screen WebRTC Video Call Room */}
      {isInCall && (
        <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col">
          {/* Header */}
          <header className="h-16 border-b border-slate-800/80 px-6 flex items-center justify-between bg-slate-900/70 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-brand-600 text-white shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <span>Video Call with {activeCallPeer?.name || 'Mentor'}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                    CONNECTED
                  </span>
                </h3>
                <p className="text-[11px] text-slate-400">WebRTC Peer-to-Peer Encryption</p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-mono text-emerald-400 font-bold">
              <Clock className="w-3.5 h-3.5 text-emerald-500" />
              <span>{formatDuration(callDuration)}</span>
            </div>
          </header>

          {/* Video Frames */}
          <main className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center justify-center max-w-6xl mx-auto w-full">
            {/* Remote Peer Video Stream */}
            <div className="relative aspect-video rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl flex items-center justify-center overflow-hidden">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />

              {/* Fallback avatar overlay if no remote video track */}
              {!remoteStream && (
                <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3 bg-slate-900">
                  <Avatar name={activeCallPeer?.name || 'User'} src={activeCallPeer?.avatar} size="xl" />
                  <p className="text-xs text-slate-400 font-medium">Connecting video stream...</p>
                </div>
              )}

              <div className="absolute bottom-4 left-4 px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md text-[11px] font-semibold text-slate-200">
                {activeCallPeer?.name || 'Peer Participant'}
              </div>
            </div>

            {/* Local Video Stream */}
            <div className="relative aspect-video rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl flex items-center justify-center overflow-hidden">
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />

              {isVideoDisabled && (
                <div className="absolute inset-0 flex flex-col items-center justify-center space-y-2 bg-slate-900">
                  <VideoOff className="w-10 h-10 text-slate-500" />
                  <p className="text-xs text-slate-400">Camera is paused</p>
                </div>
              )}

              <div className="absolute bottom-4 left-4 px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md text-[11px] font-semibold text-slate-200">
                You {isAudioMuted ? '(Muted)' : ''}
              </div>
            </div>
          </main>

          {/* Call Controls Bar */}
          <footer className="h-20 border-t border-slate-800/80 px-6 flex items-center justify-center gap-4 bg-slate-900/80 backdrop-blur-md">
            <button
              type="button"
              onClick={toggleAudio}
              className={`p-3.5 rounded-2xl transition-all ${
                isAudioMuted ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
              title={isAudioMuted ? 'Unmute microphone' : 'Mute microphone'}
            >
              {isAudioMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={toggleVideo}
              className={`p-3.5 rounded-2xl transition-all ${
                isVideoDisabled ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
              title={isVideoDisabled ? 'Start video' : 'Stop video'}
            >
              {isVideoDisabled ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={endCall}
              className="p-3.5 px-6 rounded-2xl bg-rose-600 text-white font-semibold hover:bg-rose-700 flex items-center gap-2 shadow-lg shadow-rose-600/30 transition-all"
              title="End call"
            >
              <PhoneOff className="w-5 h-5" />
              <span className="text-xs">End Call</span>
            </button>
          </footer>
        </div>
      )}
    </>
  );
};
