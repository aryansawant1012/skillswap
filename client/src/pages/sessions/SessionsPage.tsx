import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  Clock,
  Video,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Coins,
  Sparkles,
  User as UserIcon,
  ArrowRight,
  RefreshCw,
  Star,
  GraduationCap,
  Plus,
  Play,
  Check,
  Award,
  Zap
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { Session, SessionStatus } from '../../types/session';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Avatar } from '../../components/common/Avatar';
import { Skeleton } from '../../components/common/Skeleton';
import { InteractiveClassroomModal } from '../../components/classroom/InteractiveClassroomModal';
import { CreateSkillModal } from '../../components/skills/CreateSkillModal';

export const SessionsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const [rolePerspective, setRolePerspective] = useState<'all' | 'learner' | 'mentor'>('all');
  const [activeTab, setActiveTab] = useState<'scheduled' | 'requested' | 'completed' | 'cancelled'>('scheduled');
  const [activeVideoSession, setActiveVideoSession] = useState<Session | null>(null);
  const [acceptedSessionModal, setAcceptedSessionModal] = useState<Session | null>(null);
  const [isCreateSkillModalOpen, setIsCreateSkillModalOpen] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showNotification = (text: string, type: 'success' | 'error' = 'success') => {
    setNotificationMsg({ type, text });
    setTimeout(() => setNotificationMsg(null), 4500);
  };

  // Fetch User Sessions
  const { data: sessions = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['user-sessions', rolePerspective],
    queryFn: async () => {
      const res = await api.get(`/sessions?role=${rolePerspective}`);
      return (res.data?.data || []) as Session[];
    },
    enabled: !!user,
  });

  // Mutation: Update Status (Accept / Reject / Cancel / Demo Accept)
  const updateStatusMutation = useMutation({
    mutationFn: async ({
      sessionId,
      status,
      cancelReason,
      isDemo,
    }: {
      sessionId: string;
      status: SessionStatus;
      cancelReason?: string;
      isDemo?: boolean;
    }) => {
      const res = await api.patch(`/sessions/${sessionId}/status`, { status, cancelReason, isDemo });
      return res.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['user-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-info'] });
      refreshUser();
      if (variables.status === 'scheduled' || variables.status === 'accepted') {
        showNotification('Session accepted and placed into Scheduled! Ready to launch live classroom.');
      } else if (variables.status === 'cancelled' || variables.status === 'rejected') {
        showNotification('Session cancelled. Held credits have been automatically refunded.');
      } else if (variables.status === 'ongoing') {
        showNotification('Session live! Entering collaborative interactive classroom studio...');
      }
    },
    onError: (err: any) => {
      showNotification(err.response?.data?.message || 'Failed to update session status', 'error');
    },
  });

  // Handler: Mentor Accepts Booking Request
  const handleAcceptRequest = async (session: Session) => {
    try {
      await updateStatusMutation.mutateAsync({
        sessionId: session._id,
        status: 'accepted',
      });
      setActiveTab('scheduled');
      setAcceptedSessionModal(session);
    } catch {
      // Error notification handled by mutation
    }
  };


  // Handler: Launch Live Interactive Classroom Studio
  const handleEnterLiveClassroom = (session: Session) => {
    if (session.status === 'scheduled') {
      updateStatusMutation.mutate({
        sessionId: session._id,
        status: 'ongoing',
      });
    }
    setActiveVideoSession({ ...session, status: 'ongoing' });
  };

  // Mutation: Confirm Completion (Learner releases credits)
  const confirmCompletionMutation = useMutation({
    mutationFn: async ({ sessionId, rating, feedback }: { sessionId: string; rating: number; feedback: string }) => {
      const res = await api.post(`/sessions/${sessionId}/confirm`, { rating, learnerFeedback: feedback });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-info'] });
      queryClient.invalidateQueries({ queryKey: ['gamification-summary'] });
      refreshUser();
      showNotification('Session completed and credits released to mentor! Verified certificate issued.');
    },
    onError: (err: any) => {
      showNotification(err.response?.data?.message || 'Failed to complete session', 'error');
    },
  });


  // Counts for tabs & perspectives
  const scheduledCount = sessions.filter((s) => s.status === 'scheduled' || s.status === 'ongoing').length;
  const requestedCount = sessions.filter((s) => s.status === 'requested').length;
  const completedCount = sessions.filter((s) => s.status === 'completed').length;
  const cancelledCount = sessions.filter((s) => s.status === 'cancelled' || s.status === 'rejected').length;

  const learnerCount = sessions.filter((s) => s.learner?._id?.toString() === user?._id?.toString()).length;
  const mentorCount = sessions.filter((s) => s.mentor?._id?.toString() === user?._id?.toString()).length;

  const filteredSessions = sessions.filter((s) => {
    if (activeTab === 'scheduled') {
      return s.status === 'scheduled' || s.status === 'ongoing';
    }
    if (activeTab === 'requested') {
      return s.status === 'requested';
    }
    if (activeTab === 'completed') {
      return s.status === 'completed';
    }
    if (activeTab === 'cancelled') {
      return s.status === 'cancelled' || s.status === 'rejected';
    }
    return true;
  });

  const getStatusBadge = (status: SessionStatus) => {
    switch (status) {
      case 'scheduled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider bg-[#FFDE59] text-black border border-black shadow-[1px_1px_0px_0px_#000]">
            <Clock className="w-3 h-3" /> Scheduled & Ready
          </span>
        );
      case 'ongoing':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider bg-emerald-400 text-black border border-black shadow-[1px_1px_0px_0px_#000] animate-pulse">
            <Video className="w-3 h-3" /> Live Ongoing Now
          </span>
        );
      case 'requested':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider bg-amber-200 text-black border border-black shadow-[1px_1px_0px_0px_#000]">
            <Clock className="w-3 h-3" /> Request Pending
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider bg-emerald-200 text-black border border-black shadow-[1px_1px_0px_0px_#000]">
            <CheckCircle2 className="w-3 h-3" /> Completed & Finalized
          </span>
        );
      case 'rejected':
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider bg-rose-200 text-black border border-black shadow-[1px_1px_0px_0px_#000]">
            <XCircle className="w-3 h-3" /> Cancelled (Refunded)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-black uppercase bg-slate-200 text-black border border-black">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Toast Notification */}
      {notificationMsg && (
        <div
          className={`flex items-center justify-between gap-3 p-4 border-2 border-black rounded-2xl shadow-[4px_4px_0px_0px_#000] font-black text-xs ${
            notificationMsg.type === 'success' ? 'bg-emerald-100 text-emerald-950' : 'bg-rose-100 text-rose-950'
          } animate-in fade-in duration-200`}
        >
          <div className="flex items-center gap-2">
            {notificationMsg.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-700 shrink-0" />
            )}
            <span>{notificationMsg.text}</span>
          </div>
          <button
            onClick={() => setNotificationMsg(null)}
            className="text-black hover:opacity-75 font-bold uppercase text-[10px]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-2">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFDE59] border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000]">
            <CalendarIcon className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Collaborative Learning & Teaching Sessions</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-black tracking-tight">
            Manage Your Sessions
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 font-medium max-w-xl">
            Accept requests, enter live interactive classrooms, and confirm escrow credit payouts. You can be both a teacher and a learner!
          </p>
        </div>

        {/* Top Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FAF8F5] active:translate-x-[1px] active:translate-y-[1px] transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {/* Offer Skill Modal Trigger */}
          <button
            type="button"
            onClick={() => setIsCreateSkillModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#ffe680] active:translate-x-[1px] active:translate-y-[1px] transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Offer a Skill to Teach</span>
          </button>

          {/* Book Session Link */}
          <Link to="/explore">
            <button
              type="button"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white border-2 border-black text-xs font-black shadow-[3px_3px_0px_0px_#000] hover:bg-slate-800 active:translate-x-[1px] active:translate-y-[1px] transition-all"
            >
              <span>Book New Session</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </Link>
        </div>
      </div>

      {/* Role Perspective Switcher & Status Tabs Navigation */}
      <div className="rounded-2xl bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {[
            { id: 'scheduled', label: 'Upcoming & Scheduled', count: scheduledCount },
            { id: 'requested', label: 'Pending Requests', count: requestedCount },
            { id: 'completed', label: 'Completed', count: completedCount },
            { id: 'cancelled', label: 'Cancelled', count: cancelledCount },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black border-2 transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-black text-white border-black shadow-[2px_2px_0px_0px_#000]'
                  : 'bg-[#FAF8F5] text-slate-800 border-black hover:bg-[#FFDE59]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                  activeTab === tab.id ? 'bg-[#FFDE59] text-black' : 'bg-slate-200 text-slate-800'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Perspective Filter Segmented Control */}
        <div className="flex items-center gap-2 pt-2 lg:pt-0 border-t-2 lg:border-t-0 border-slate-100 self-start lg:self-auto">
          <span className="text-xs font-black uppercase text-slate-700 tracking-wider">Perspective:</span>
          <div className="flex items-center p-1 bg-[#FAF8F5] border-2 border-black rounded-xl shadow-[2px_2px_0px_0px_#000]">
            <button
              onClick={() => setRolePerspective('all')}
              className={`px-3 py-1 rounded-lg text-xs font-black uppercase transition-all ${
                rolePerspective === 'all'
                  ? 'bg-black text-white'
                  : 'text-slate-700 hover:text-black'
              }`}
            >
              All ({sessions.length})
            </button>
            <button
              onClick={() => setRolePerspective('learner')}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-black uppercase transition-all ${
                rolePerspective === 'learner'
                  ? 'bg-[#FFDE59] text-black'
                  : 'text-slate-700 hover:text-black'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Learner</span>
            </button>
            <button
              onClick={() => setRolePerspective('mentor')}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-black uppercase transition-all ${
                rolePerspective === 'mentor'
                  ? 'bg-emerald-300 text-black'
                  : 'text-slate-700 hover:text-black'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Mentor</span>
            </button>
          </div>
        </div>
      </div>

      {/* Session Cards List */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-40 rounded-2xl bg-white border-2 border-black p-6 animate-pulse shadow-[4px_4px_0px_0px_#000]"
            />
          ))}
        </div>
      ) : filteredSessions.length > 0 ? (
        <div className="space-y-4">
          {filteredSessions.map((session) => {
            const isMentor = session.mentor?._id?.toString() === user?._id?.toString();
            const isLearner = session.learner?._id?.toString() === user?._id?.toString();
            const otherParty = isMentor ? session.learner : session.mentor;

            return (
              <div
                key={session._id}
                className="rounded-2xl border-2 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000] hover:shadow-[6px_6px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  {/* Left: Role, Avatar, Details */}
                  <div className="flex items-start gap-4">
                    <Avatar
                      name={otherParty?.name || 'User'}
                      src={otherParty?.avatar}
                      size="lg"
                      isOnline={true}
                    />

                    <div className="space-y-2 max-w-xl">
                      {/* Top Badges */}
                      <div className="flex flex-wrap items-center gap-2">
                        {getStatusBadge(session.status)}

                        {/* Dual-Role Identifier Badge */}
                        {isMentor ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                            ⚡ You are the Mentor
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                            🎓 You are the Learner
                          </span>
                        )}

                        <span className="text-xs font-bold text-slate-700">
                          {isMentor ? 'Student:' : 'Mentored by:'}{' '}
                          <strong className="text-black font-black">{otherParty?.name || 'Peer Member'}</strong>
                        </span>
                      </div>

                      {/* Skill Title */}
                      <h3 className="text-lg font-black text-black leading-snug">
                        {session.skill?.title || 'Collaborative Peer Learning Session'}
                      </h3>

                      {/* Session Metadata Pills */}
                      <div className="flex flex-wrap items-center gap-3 text-xs pt-0.5">
                        <span className="flex items-center gap-1.5 font-black text-black bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-black">
                          <CalendarIcon className="w-3.5 h-3.5 text-black" />
                          {session.scheduledDate}
                        </span>

                        <span className="flex items-center gap-1.5 font-bold text-slate-700 bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-black">
                          <Clock className="w-3.5 h-3.5 text-black" />
                          {session.startTime} - {session.endTime} ({session.durationMinutes}m)
                        </span>

                        <span className="flex items-center gap-1.5 font-black text-emerald-900 bg-emerald-100 px-2.5 py-1 rounded-lg border border-black shadow-[1px_1px_0px_0px_#000]">
                          <Coins className="w-3.5 h-3.5 text-emerald-700" />
                          {session.creditAmount} Credits Held in Escrow
                        </span>
                      </div>

                      {/* Notes / Agenda */}
                      {session.notes && (
                        <div className="p-3 bg-[#FAF8F5] border border-black rounded-xl text-xs text-slate-800 italic">
                          &quot;{session.notes}&quot;
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between lg:justify-center gap-3 pt-4 lg:pt-0 border-t-2 lg:border-t-0 border-slate-100">
                    {/* CASE 1: Pending Request */}
                    {session.status === 'requested' && (
                      <div className="flex flex-wrap items-center gap-2">
                        {/* If User is the Mentor: Can Accept or Decline */}
                        {isMentor ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                updateStatusMutation.mutate({
                                  sessionId: session._id,
                                  status: 'rejected',
                                  cancelReason: 'Mentor declined request',
                                })
                              }
                              className="px-3 py-2 rounded-xl bg-white border-2 border-black text-rose-700 text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-rose-50"
                            >
                              ✕ Decline
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAcceptRequest(session)}
                              disabled={updateStatusMutation.isPending}
                              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 border-2 border-black text-black text-xs font-black shadow-[3px_3px_0px_0px_#000] hover:bg-emerald-300 active:translate-x-[1px] active:translate-y-[1px]"
                            >
                              <Check className="w-4 h-4 stroke-[3]" />
                              <span>{updateStatusMutation.isPending ? 'Accepting...' : 'Accept Request'}</span>
                            </button>
                          </>
                        ) : (
                          /* If User is the Learner: Can cancel and receive auto-refund of escrowed credits */
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-500 italic">
                              Awaiting mentor confirmation...
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateStatusMutation.mutate({
                                  sessionId: session._id,
                                  status: 'cancelled',
                                  cancelReason: 'Cancelled by learner',
                                })
                              }
                              className="px-3 py-2 rounded-xl bg-white border-2 border-black text-slate-700 hover:text-rose-700 text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-rose-50"
                            >
                              Cancel Request (Refund Credits)
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* CASE 2: Scheduled or Ongoing -> Live Classroom Access */}
                    {(session.status === 'scheduled' || session.status === 'ongoing') && (
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Enter Live Classroom Button */}
                        <button
                          type="button"
                          onClick={() => handleEnterLiveClassroom(session)}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFDE59] text-black border-2 border-black font-black text-xs shadow-[3px_3px_0px_0px_#000] hover:bg-[#ffe680] active:translate-x-[1px] active:translate-y-[1px] transition-all"
                        >
                          <Video className="w-4 h-4 stroke-[2.5]" />
                          <span>Enter Live Classroom</span>
                        </button>

                        {/* Learner Finalize / Release Escrow */}
                        {isLearner && (
                          <button
                            type="button"
                            onClick={() => setActiveVideoSession(session)}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-100 text-emerald-950 border-2 border-black font-black text-xs shadow-[2px_2px_0px_0px_#000] hover:bg-emerald-200"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Complete & Release Escrow</span>
                          </button>
                        )}

                        {/* Cancel Option */}
                        <button
                          type="button"
                          onClick={() =>
                            updateStatusMutation.mutate({
                              sessionId: session._id,
                              status: 'cancelled',
                              cancelReason: 'Cancelled by user',
                            })
                          }
                          className="text-[11px] font-bold text-slate-500 hover:text-rose-700 underline"
                        >
                          Cancel Session
                        </button>
                      </div>
                    )}

                    {/* CASE 3: Completed Session Review */}
                    {session.status === 'completed' && (
                      <div className="space-y-2 text-right">
                        {session.learnerRating && (
                          <div className="inline-flex items-center gap-1 text-xs font-black text-amber-900 bg-amber-100 px-3 py-1 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span>Rating: {session.learnerRating}/5 Stars</span>
                          </div>
                        )}
                        <div>
                          <Link to="/verify">
                            <span className="inline-flex items-center gap-1 text-[11px] font-black text-black hover:text-emerald-700 underline">
                              <Award className="w-3.5 h-3.5" />
                              View Verified Certificate
                            </span>
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-3xl border-2 border-dashed border-black bg-white p-12 text-center space-y-5 max-w-xl mx-auto shadow-[4px_4px_0px_0px_#000]">
          <div className="w-14 h-14 rounded-2xl bg-[#FFDE59] border-2 border-black text-black flex items-center justify-center mx-auto shadow-[2px_2px_0px_0px_#000]">
            <CalendarIcon className="w-7 h-7 stroke-[2.5]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-black text-black">
              No {activeTab} sessions found
            </h3>
            <p className="text-xs text-slate-600 font-medium max-w-md mx-auto">
              {activeTab === 'scheduled'
                ? 'You do not have any live or upcoming scheduled sessions right now. Browse skills to learn or list a skill to teach!'
                : activeTab === 'requested'
                ? 'No pending session requests at the moment. Browse the marketplace to book a session or offer a skill to teach!'
                : `You currently have zero sessions in the ${activeTab} category.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/explore">
              <Button variant="primary" size="sm">
                Explore Marketplace to Learn
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => setIsCreateSkillModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FAF8F5]"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Offer a Skill to Teach</span>
            </button>
          </div>
        </div>
      )}

      {/* Reusable Skill Creation / Session Upload Modal */}
      <CreateSkillModal
        isOpen={isCreateSkillModalOpen}
        onClose={() => setIsCreateSkillModalOpen(false)}
        onSuccess={() => {
          showNotification('Skill offering successfully published to marketplace! Check Pending Requests.');
          setActiveTab('requested');
        }}
      />

      {/* Interactive Collaborative Live Classroom Studio Modal */}
      {activeVideoSession && (
        <InteractiveClassroomModal
          isOpen={!!activeVideoSession}
          onClose={() => setActiveVideoSession(null)}
          session={activeVideoSession}
          isLearner={activeVideoSession.learner?._id?.toString() === user?._id?.toString()}
          onConfirmCompletion={async (rating, feedback) => {
            await confirmCompletionMutation.mutateAsync({
              sessionId: activeVideoSession._id,
              rating,
              feedback,
            });
            setActiveVideoSession(null);
          }}
        />
      )}

      {/* Mentor Accepted Booking Celebratory Modal */}
      {acceptedSessionModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white border-[3px] border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000] space-y-6 text-black animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#FFDE59] border-2 border-black flex items-center justify-center shadow-[3px_3px_0px_0px_#000] shrink-0">
                <CheckCircle2 className="w-8 h-8 stroke-[2.5] text-black" />
              </div>
              <div>
                <span className="px-2 py-0.5 rounded bg-emerald-200 text-black border border-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                  ⚡ Mentor Action Confirmed
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-black">Booking Accepted! 🎉</h3>
                <p className="text-xs text-slate-700 font-bold mt-0.5">
                  The session is now locked in escrow and ready for live collaboration.
                </p>
              </div>
            </div>

            {/* Session Card Info */}
            <div className="p-4 bg-[#FAF8F5] border-2 border-black rounded-2xl space-y-2.5 shadow-[2px_2px_0px_0px_#000]">
              <h4 className="text-sm font-black text-black">
                {acceptedSessionModal.skill?.title || 'Peer Mentorship Session'}
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs font-bold text-slate-700 pt-1">
                <div>
                  <span className="block text-[10px] uppercase font-black text-slate-500">Student</span>
                  <span className="text-black font-black">
                    {acceptedSessionModal.learner?.name || 'Peer Learner'}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-black text-slate-500">Escrow Locked</span>
                  <span className="text-emerald-700 font-black">
                    ⚡ {acceptedSessionModal.creditAmount} Credits
                  </span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const s = acceptedSessionModal;
                  setAcceptedSessionModal(null);
                  handleEnterLiveClassroom(s);
                }}
                className="w-full sm:w-1/2 py-3 rounded-xl bg-[#FFDE59] hover:bg-[#ffe680] text-black border-2 border-black font-black text-xs shadow-[3px_3px_0px_0px_#000] flex items-center justify-center gap-2 active:translate-x-[1px] active:translate-y-[1px]"
              >
                <Video className="w-4 h-4 stroke-[2.5]" />
                <span>Enter Live Classroom Now</span>
              </button>

              <button
                type="button"
                onClick={() => setAcceptedSessionModal(null)}
                className="w-full sm:w-1/2 py-3 rounded-xl bg-white hover:bg-[#FAF8F5] text-black border-2 border-black font-black text-xs shadow-[2px_2px_0px_0px_#000]"
              >
                Keep in Scheduled List
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
