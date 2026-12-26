import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Star,
  MapPin,
  Globe,
  CheckCircle2,
  Calendar,
  Sparkles,
  ShieldCheck,
  Coins,
  ArrowRight,
  ExternalLink,
  MessageSquare,
  Video,
  ThumbsUp
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { MentorReviewsSummary } from '../../types/community';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/common/Card';
import { CreditBadge } from '../../components/common/CreditBadge';
import { AvailabilityPicker } from '../../components/calendar/AvailabilityPicker';
import { Skeleton } from '../../components/common/Skeleton';
import { Modal } from '../../components/common/Modal';

export const PublicMentorProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { startCall } = useSocket();

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [selectedSkillId, setSelectedSkillId] = useState<string>('');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [sessionNotes, setSessionNotes] = useState('');
  const [isStartingChat, setIsStartingChat] = useState(false);

  const handleStartChat = async () => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    if (!id) return;
    setIsStartingChat(true);
    try {
      await api.post('/chat/conversations', { recipientId: id });
      navigate('/chat');
    } catch {
      navigate('/chat');
    } finally {
      setIsStartingChat(false);
    }
  };

  // Fetch Mentor Public Details
  const { data: mentor, isLoading: isMentorLoading } = useQuery({
    queryKey: ['mentor-profile', id],
    queryFn: async () => {
      const res = await api.get(`/users/${id}`);
      return res.data?.data;
    },
    enabled: !!id,
  });

  // Fetch Mentor's Active Skills
  const { data: mentorSkills, isLoading: isSkillsLoading } = useQuery({
    queryKey: ['mentor-skills', id],
    queryFn: async () => {
      const res = await api.get(`/skills?mentorId=${id}`);
      // Fallback filter if backend returns all
      const all = (res.data?.data || []) as any[];
      return all.filter((s) => (s.mentor?._id || s.mentor) === id);
    },
    enabled: !!id,
  });

  // Fetch Mentor's Verified Reviews
  const { data: reviewsData, isLoading: isReviewsLoading } = useQuery({
    queryKey: ['mentor-reviews', id],
    queryFn: async () => {
      const res = await api.get(`/reviews/mentor/${id}`);
      return res.data?.data as MentorReviewsSummary;
    },
    enabled: !!id,
  });

  const handleSlotSelected = (date: string, slot: string) => {
    setSelectedDate(date);
    setSelectedSlot(slot);
  };

  const handleOpenBooking = (skillId: string) => {
    setSelectedSkillId(skillId);
    setIsBookingModalOpen(true);
  };

  if (isMentorLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-6">
        <Skeleton height={200} className="rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton height={300} className="rounded-2xl" />
          <Skeleton height={300} className="col-span-2 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center bg-white rounded-3xl border border-slate-200 shadow-subtle space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Mentor Profile Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested mentor profile does not exist or has been deactivated.
        </p>
        <Link to="/explore">
          <Button variant="primary" size="sm">
            Return to Marketplace
          </Button>
        </Link>
      </div>
    );
  }

  const selectedSkill = mentorSkills?.find((s: any) => s._id === selectedSkillId) || mentorSkills?.[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Mentor Header Card */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-subtle flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          <Avatar name={mentor.name} src={mentor.avatar} size="xl" isOnline={true} />

          <div className="space-y-1.5">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">{mentor.name}</h1>
              {mentor.isVerified && (
                <span title="Verified SkillSwap Mentor">
                  <CheckCircle2 className="w-5 h-5 text-brand-600 fill-brand-100" />
                </span>
              )}
              <Badge variant="credit" size="sm" className="capitalize">
                {mentor.role}
              </Badge>
            </div>

            <p className="text-xs sm:text-sm font-medium text-slate-700">
              {mentor.headline || 'Senior Engineering Mentor'}
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-400 pt-1">
              {mentor.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {mentor.location}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" /> {mentor.languages?.join(', ') || 'English'}
              </span>
            </div>

            {/* Direct Connect Buttons */}
            {currentUser?._id !== mentor._id && (
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
                  isLoading={isStartingChat}
                  onClick={handleStartChat}
                >
                  Direct Message
                </Button>
                <Button
                  variant="credit"
                  size="sm"
                  leftIcon={<Video className="w-3.5 h-3.5" />}
                  onClick={() => startCall(mentor._id, mentor.name, mentor.avatar)}
                >
                  Video Call
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Rating and Session Stats */}
        <div className="flex items-center gap-5 bg-slate-50 border border-slate-100 rounded-2xl p-4 text-center">
          <div>
            <div className="flex items-center justify-center gap-1 text-base font-bold text-amber-600">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>{mentor.ratingAvg?.toFixed(1) || '5.0'}</span>
            </div>
            <span className="text-[10px] text-slate-400 block uppercase">
              {mentor.ratingCount || 0} Reviews
            </span>
          </div>
          <div className="w-px h-8 bg-slate-200" />
          <div>
            <span className="text-base font-bold text-slate-900">{mentor.sessionsCompleted || 0}</span>
            <span className="text-[10px] text-slate-400 block uppercase">Sessions</span>
          </div>
          <div className="w-px h-8 bg-slate-200" />
          <div>
            <span className="text-base font-bold text-emerald-600">{mentor.hoursTaught || 0}h</span>
            <span className="text-[10px] text-slate-400 block uppercase">Taught</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Bio & Skills */}
        <div className="lg:col-span-2 space-y-6">
          {/* Bio */}
          <Card>
            <CardHeader>
              <CardTitle>About {mentor.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {mentor.bio || 'This mentor has not provided a detailed biography yet.'}
              </p>

              {/* Skills Offered Pills */}
              {mentor.skillsOffered && mentor.skillsOffered.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Core Competencies
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {mentor.skillsOffered.map((sk: string, i: number) => (
                      <Badge key={i} variant="info" size="sm">
                        {sk}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Active Skills Offerings */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Offered Skills & Learning Modules ({mentorSkills?.length || 0})
            </h3>

            {mentorSkills && mentorSkills.length > 0 ? (
              <div className="space-y-4">
                {mentorSkills.map((skill: any) => (
                  <Card key={skill._id} className="p-5 hover:border-brand-200 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5 max-w-lg">
                        <div className="flex items-center gap-2">
                          <Badge variant="info" size="sm">
                            {skill.category}
                          </Badge>
                          <Badge variant="outline" size="sm" className="capitalize">
                            {skill.level}
                          </Badge>
                        </div>
                        <h4 className="font-bold text-slate-900 text-sm">{skill.title}</h4>
                        <p className="text-xs text-slate-600 line-clamp-2">{skill.description}</p>
                      </div>

                      <div className="flex flex-col sm:items-end justify-between gap-2">
                        <CreditBadge amount={skill.hourlyRateCredits} size="sm" />
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleOpenBooking(skill._id)}
                        >
                          Book Session
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No specific courses listed yet.</p>
            )}
          </div>

          {/* Verified Reviews Section */}
          <div className="space-y-4 pt-4 border-t border-slate-200/80">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Verified Peer Reviews ({reviewsData?.total || 0})
                </h3>
                <p className="text-xs text-slate-500">
                  Reviews from learners who completed 1-on-1 collaborative sessions
                </p>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-bold text-xs">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>{reviewsData?.average?.toFixed(1) || '5.0'} / 5.0</span>
              </div>
            </div>

            {/* Star Distribution Breakdown */}
            {reviewsData && reviewsData.total > 0 && (
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-subtle grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="text-center sm:text-left space-y-1">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {reviewsData.average.toFixed(1)}
                  </span>
                  <div className="flex items-center justify-center sm:justify-start gap-1 text-amber-500">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= Math.round(reviewsData.average)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400">Based on {reviewsData.total} verified sessions</p>
                </div>

                <div className="space-y-1 text-[11px]">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = reviewsData.distribution?.[star] || 0;
                    const pct = reviewsData.total > 0 ? Math.round((count / reviewsData.total) * 100) : 0;
                    return (
                      <div key={star} className="flex items-center gap-2">
                        <span className="w-6 text-slate-600 font-medium text-right">{star}★</span>
                        <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-400 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-slate-400 text-right">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Reviews Cards List */}
            {reviewsData?.reviews && reviewsData.reviews.length > 0 ? (
              <div className="space-y-3">
                {reviewsData.reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-subtle space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={rev.reviewer?.name || 'Learner'} src={rev.reviewer?.avatar} size="sm" />
                        <div>
                          <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                            <span>{rev.reviewer?.name}</span>
                            {rev.isVerified && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                Verified
                              </span>
                            )}
                          </h4>
                          <span className="text-[10px] text-slate-400">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>

                    {rev.tags && rev.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {rev.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                          >
                            ✓ {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No reviews yet for this mentor.</p>
            )}
          </div>
        </div>

        {/* Right Column: Embedded Availability & Booking Widget */}
        <div className="space-y-6">
          <div className="sticky top-24">
            {id && (
              <AvailabilityPicker
                mentorId={id}
                onSelectSlot={handleSlotSelected}
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
              />
            )}

            {selectedSlot && (
              <div className="mt-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-subtle space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Selected Date:</span>
                  <span className="font-bold text-slate-800">{selectedDate}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Selected Time:</span>
                  <span className="font-bold text-slate-800">{selectedSlot}</span>
                </div>
                <Button
                  variant="credit"
                  size="md"
                  className="w-full"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => setIsBookingModalOpen(true)}
                >
                  Confirm & Reserve Slot
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Confirmation Modal */}
      {isBookingModalOpen && (
        <Modal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          title="Confirm Session Request"
          description={`Booking 1-on-1 collaborative session with ${mentor.name}`}
          maxWidth="md"
        >
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Skill Module:</span>
                <span className="font-semibold text-slate-900">
                  {selectedSkill?.title || 'General Peer Mentorship'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Scheduled Date:</span>
                <span className="font-semibold text-slate-900">{selectedDate || 'Select in calendar'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Time Slot:</span>
                <span className="font-semibold text-slate-900">{selectedSlot || 'Select in calendar'}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold">
                <span className="text-slate-700">Credits Escrow Hold:</span>
                <span className="text-emerald-600">
                  {selectedSkill?.hourlyRateCredits || 15} Credits
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Session Goals & Questions for Mentor
              </label>
              <textarea
                rows={3}
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                placeholder="What specific challenge or concept would you like to focus on?"
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsBookingModalOpen(false)}
              >
                Back
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  setIsBookingModalOpen(false);
                  navigate('/sessions');
                }}
              >
                Send Session Request
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
