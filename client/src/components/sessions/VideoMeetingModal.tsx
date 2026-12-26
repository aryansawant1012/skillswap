import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  PhoneOff,
  Clock,
  Star,
  Sparkles,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Coins
} from 'lucide-react';
import { Session } from '../../types/session';
import { useSocket } from '../../contexts/SocketContext';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { Avatar } from '../common/Avatar';
import { Modal } from '../common/Modal';

export interface VideoMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: Session;
  isLearner: boolean;
  onConfirmCompletion: (rating: number, feedback: string) => Promise<void>;
}

export const VideoMeetingModal: React.FC<VideoMeetingModalProps> = ({
  isOpen,
  onClose,
  session,
  isLearner,
  onConfirmCompletion,
}) => {
  const { startCall } = useSocket();
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isSharingScreen, setIsSharingScreen] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(3600); // 60 mins countdown
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const otherUser = isLearner ? session.mentor : session.learner;

  const handleLaunchPeerCall = () => {
    if (otherUser) {
      onClose();
      startCall(otherUser._id, otherUser.name, otherUser.avatar);
    }
  };

  // Timer countdown
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleFinalize = async () => {
    setIsSubmitting(true);
    try {
      await onConfirmCompletion(rating, feedback);
      setIsConfirmModalOpen(false);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col">
      {/* Top Session Bar */}
      <header className="h-16 border-b border-slate-800/80 px-6 flex items-center justify-between bg-slate-900/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <span>{session.skill?.title || 'Collaborative Learning Session'}</span>
              <Badge variant="credit" size="sm" className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                LIVE ROOM
              </Badge>
            </h3>
            <p className="text-[11px] text-slate-400">
              Mentor: {session.mentor?.name} | Learner: {session.learner?.name}
            </p>
          </div>
        </div>

        {/* Timer & Completion Action */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs font-mono text-emerald-400 font-bold">
            <Clock className="w-3.5 h-3.5 text-emerald-500" />
            <span>{formatTime(secondsRemaining)} remaining</span>
          </div>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<Video className="w-4 h-4 text-brand-400" />}
            onClick={handleLaunchPeerCall}
            className="border-slate-700 text-slate-200 hover:bg-slate-800"
          >
            Direct WebRTC Call
          </Button>

          {isLearner && !session.isConfirmedByLearner && (
            <Button
              variant="credit"
              size="sm"
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
              onClick={() => setIsConfirmModalOpen(true)}
            >
              Complete & Release Credits
            </Button>
          )}
        </div>
      </header>

      {/* Main Video Grid */}
      <main className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center justify-center max-w-6xl mx-auto w-full">
        {/* Remote Participant View */}
        <div className="relative aspect-video rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl flex flex-col items-center justify-center overflow-hidden group">
          <div className="text-center space-y-3">
            <Avatar
              name={isLearner ? session.mentor?.name : session.learner?.name}
              src={isLearner ? session.mentor?.avatar : session.learner?.avatar}
              size="xl"
              className="ring-4 ring-brand-500/30 shadow-2xl"
            />
            <div>
              <p className="text-sm font-semibold text-slate-200">
                {isLearner ? session.mentor?.name : session.learner?.name}
              </p>
              <span className="text-xs text-emerald-400 flex items-center justify-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                Active in call (Speaking)
              </span>
            </div>
          </div>

          {/* Bottom left tag */}
          <div className="absolute bottom-4 left-4 px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md text-[11px] font-medium text-slate-300">
            {isLearner ? `Mentor: ${session.mentor?.name}` : `Learner: ${session.learner?.name}`}
          </div>
        </div>

        {/* Self View */}
        <div className="relative aspect-video rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl flex flex-col items-center justify-center overflow-hidden">
          {isVideoOn ? (
            <div className="text-center space-y-3">
              <Avatar
                name={isLearner ? session.learner?.name : session.mentor?.name}
                src={isLearner ? session.learner?.avatar : session.mentor?.avatar}
                size="xl"
                className="ring-4 ring-emerald-500/30 shadow-2xl"
              />
              <p className="text-sm font-semibold text-slate-200">You (Camera On)</p>
            </div>
          ) : (
            <div className="text-center space-y-2 text-slate-500">
              <VideoOff className="w-10 h-10 mx-auto" />
              <p className="text-xs">Your camera is turned off</p>
            </div>
          )}

          {/* Bottom left tag */}
          <div className="absolute bottom-4 left-4 px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md text-[11px] font-medium text-slate-300">
            You {isMicOn ? '(Mic active)' : '(Muted)'}
          </div>
        </div>
      </main>

      {/* Bottom Control Bar */}
      <footer className="h-20 border-t border-slate-800/80 px-6 flex items-center justify-center gap-4 bg-slate-900/80 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setIsMicOn(!isMicOn)}
          className={`p-3.5 rounded-2xl transition-all ${
            isMicOn
              ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              : 'bg-rose-600 text-white hover:bg-rose-700'
          }`}
          title={isMicOn ? 'Mute microphone' : 'Unmute microphone'}
        >
          {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={() => setIsVideoOn(!isVideoOn)}
          className={`p-3.5 rounded-2xl transition-all ${
            isVideoOn
              ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              : 'bg-rose-600 text-white hover:bg-rose-700'
          }`}
          title={isVideoOn ? 'Turn off video' : 'Turn on video'}
        >
          {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={() => setIsSharingScreen(!isSharingScreen)}
          className={`p-3.5 rounded-2xl transition-all ${
            isSharingScreen
              ? 'bg-brand-600 text-white hover:bg-brand-700'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
          title="Share screen"
        >
          <MonitorUp className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onClose}
          className="p-3.5 px-6 rounded-2xl bg-rose-600 text-white font-semibold hover:bg-rose-700 flex items-center gap-2 shadow-lg shadow-rose-600/30 transition-all"
          title="Leave session"
        >
          <PhoneOff className="w-5 h-5" />
          <span className="text-xs">Leave Call</span>
        </button>
      </footer>

      {/* Learner Completion & Rating Dialog */}
      {isConfirmModalOpen && (
        <Modal
          isOpen={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          title="Finalize Session & Release Credits"
          description={`Confirm that your session with ${session.mentor?.name} was conducted successfully.`}
          maxWidth="md"
        >
          <div className="space-y-4 text-slate-800">
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                <Coins className="w-4 h-4 text-emerald-600" />
                <span>Credits Release: {session.creditAmount} Credits</span>
              </div>
              <p className="text-[11px] text-emerald-700">
                This will release the escrowed credits directly to the mentor&apos;s wallet.
              </p>
            </div>

            {/* Rating Stars */}
            <div className="space-y-1.5 text-center">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Rate Mentor Experience
              </label>
              <div className="flex items-center justify-center gap-2 pt-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    className="p-1 hover:scale-110 transition-transform focus:outline-none"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        s <= rating
                          ? 'text-amber-500 fill-amber-500'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Feedback textarea */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Feedback & Review (Optional)
              </label>
              <textarea
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="What was most helpful about this mentor's guidance?"
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsConfirmModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="credit"
                size="md"
                isLoading={isSubmitting}
                onClick={handleFinalize}
              >
                Confirm Completion & Payout
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
