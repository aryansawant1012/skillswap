import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  User as UserIcon,
  Camera,
  MapPin,
  Globe,
  Briefcase,
  GraduationCap,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Coins,
  Tag,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { api } from '../../api/client';
import { uploadFileToFirebase } from '../../config/firebase';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/common/Card';
import { Avatar } from '../../components/common/Avatar';
import { Modal } from '../../components/common/Modal';
import { SKILL_CATEGORIES } from '../../types/skill';
import { GamificationSummary, BadgeItem } from '../../types/gamification';
import { CertificateItem } from '../../types/certificate';
import { GamificationWidget } from '../../components/gamification/GamificationWidget';
import {
  Trophy,
  Flame,
  Award as AwardIcon,
  Lock,
  Check,
  ShieldCheck,
  Share2,
  Zap
} from 'lucide-react';
import { CreateSkillModal } from '../../components/skills/CreateSkillModal';

export const ProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<'details' | 'skills' | 'experience' | 'achievements' | 'certificates'>('details');
  const [badgeCategoryFilter, setBadgeCategoryFilter] = useState<string>('all');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Certificates Query
  const { data: certificatesList = [], isLoading: isCertificatesLoading } = useQuery<CertificateItem[]>({
    queryKey: ['my-certificates'],
    queryFn: async () => {
      const res = await api.get('/certificates/my');
      return res.data?.data?.certificates || [];
    },
    enabled: !!user,
  });

  // Gamification & Badges Queries
  const { data: gamificationSummary } = useQuery({
    queryKey: ['gamification-summary'],
    queryFn: async () => {
      const res = await api.get('/gamification/summary');
      return res.data?.data as GamificationSummary;
    },
    enabled: !!user,
  });

  const { data: badgesList, isLoading: isBadgesLoading } = useQuery({
    queryKey: ['all-badges'],
    queryFn: async () => {
      const res = await api.get('/gamification/badges');
      return res.data?.data as BadgeItem[];
    },
    enabled: !!user,
  });

  // Profile Form State
  const [name, setName] = useState(user?.name || '');
  const [headline, setHeadline] = useState(user?.headline || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [portfolioUrl, setPortfolioUrl] = useState(user?.portfolioUrl || '');
  const [githubUrl, setGithubUrl] = useState(user?.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(user?.linkedinUrl || '');

  // Skills state
  const [newSkillWanted, setNewSkillWanted] = useState('');
  const [isAddSkillModalOpen, setIsAddSkillModalOpen] = useState(false);


  // Fetch Mentor's Created Skills
  const { data: mySkills, refetch: refetchMySkills } = useQuery({
    queryKey: ['my-skills'],
    queryFn: async () => {
      const res = await api.get('/skills/my');
      return res.data?.data || [];
    },
    enabled: !!user,
  });

  // Handle Photo Upload via Firebase Storage
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    setErrorMsg(null);
    try {
      const downloadUrl = await uploadFileToFirebase(file, 'avatars');
      await api.put('/users/profile', { avatar: downloadUrl });
      await refreshUser();
      setSuccessMsg('Profile photo updated successfully via Cloud Storage!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch {
      setErrorMsg('Failed to upload image. Please check file size and try again.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  // Save Profile Details
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await api.put('/users/profile', {
        name,
        headline,
        bio,
        location,
        portfolioUrl,
        githubUrl,
        linkedinUrl,
      });
      await refreshUser();
      setSuccessMsg('Profile details saved successfully!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: unknown) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(anyErr.response?.data?.message || 'Failed to save profile');
    }
  };

  // Add Skill Wanted
  const handleAddSkillWanted = async () => {
    if (!newSkillWanted.trim() || !user) return;
    const currentWanted = user.skillsWanted || [];
    if (!currentWanted.includes(newSkillWanted.trim())) {
      const updated = [...currentWanted, newSkillWanted.trim()];
      await api.put('/users/profile', { skillsWanted: updated });
      await refreshUser();
      setNewSkillWanted('');
    }
  };

  const handleRemoveSkillWanted = async (skillToRemove: string) => {
    if (!user) return;
    const updated = (user.skillsWanted || []).filter((s) => s !== skillToRemove);
    await api.put('/users/profile', { skillsWanted: updated });
    await refreshUser();
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Profile Header Card */}
      <div className="rounded-3xl bg-white border-2 border-black p-6 sm:p-8 shadow-[4px_4px_0px_0px_#000] flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          {/* Avatar with Camera Overlay */}
          <div className="relative group">
            <Avatar name={user.name} src={user.avatar} size="xl" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingPhoto}
              className="absolute bottom-0 right-0 p-2 rounded-full bg-black text-white border-2 border-white shadow-[2px_2px_0px_0px_#000] hover:bg-[#FFDE59] hover:text-black transition-all"
              title="Upload new photo"
            >
              <Camera className="w-4 h-4 stroke-[2.5]" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1 className="text-2xl font-black text-black">{user.name}</h1>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#FFDE59] text-black border-2 border-black font-black text-[11px] uppercase shadow-[2px_2px_0px_0px_#000]">
                ⚡ Teacher & Learner
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 font-bold">
              {user.headline || 'SkillSwap Member — Peer Learner & Mentor'}
            </p>
            <div className="flex items-center justify-center sm:justify-start gap-4 text-xs font-bold text-slate-600 pt-1">
              {user.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-black" /> {user.location}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-black" /> {user.languages?.join(', ') || 'English'}
              </span>
            </div>
          </div>
        </div>

        {/* Stats summary */}
        <div className="flex items-center gap-4 bg-[#FAF8F5] border-2 border-black rounded-2xl p-4 text-center shadow-[3px_3px_0px_0px_#000]">
          <div>
            <span className="text-lg font-black text-black">{user.ratingAvg?.toFixed(1) || '5.0'}</span>
            <span className="text-[10px] font-black text-slate-600 block uppercase">Rating</span>
          </div>
          <div className="w-0.5 h-8 bg-black" />
          <div>
            <span className="text-lg font-black text-black">{user.sessionsCompleted || 0}</span>
            <span className="text-[10px] font-black text-slate-600 block uppercase">Sessions</span>
          </div>
          <div className="w-0.5 h-8 bg-black" />
          <div>
            <span className="text-lg font-black text-emerald-700">{user.hoursTaught || 0}h</span>
            <span className="text-[10px] font-black text-slate-600 block uppercase">Taught</span>
          </div>
        </div>
      </div>

      {/* Feedback Alerts */}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-100 border-2 border-black p-3.5 text-xs font-black text-emerald-950 shadow-[3px_3px_0px_0px_#000]">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-2xl bg-rose-100 border-2 border-black p-3.5 text-xs font-black text-rose-950 shadow-[3px_3px_0px_0px_#000]">
          <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'details', label: 'Basic Details & Bio' },
          { id: 'skills', label: 'Skills & Offerings (Teach & Learn)' },
          { id: 'experience', label: 'Education & Work' },
          { id: 'achievements', label: 'Achievements & Badges' },
          { id: 'certificates', label: 'Verified Certificates' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-black border-2 transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-black text-white border-black shadow-[3px_3px_0px_0px_#000]'
                : 'bg-white text-black border-black hover:bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Details & Bio */}
      {activeTab === 'details' && (
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your public bio and communication details</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Input
                  label="Headline"
                  value={headline}
                  placeholder="e.g. B.Tech Computer Engineering @ Mumbai University | Aspiring AI Engineer"
                  onChange={(e) => setHeadline(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Location"
                  value={location}
                  placeholder="e.g. Bengaluru, Karnataka / Mumbai / Pune / Remote"
                  leftIcon={<MapPin className="w-4 h-4" />}
                  onChange={(e) => setLocation(e.target.value)}
                />
                <Input
                  label="Personal Portfolio Website"
                  value={portfolioUrl}
                  placeholder="https://myportfolio.dev"
                  leftIcon={<ExternalLink className="w-4 h-4" />}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="GitHub Profile URL"
                  value={githubUrl}
                  placeholder="https://github.com/username"
                  onChange={(e) => setGithubUrl(e.target.value)}
                />
                <Input
                  label="LinkedIn Profile URL"
                  value={linkedinUrl}
                  placeholder="https://linkedin.com/in/username"
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-black uppercase tracking-wider text-black">
                  Biography & Learning Philosophy
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell learners about your background, what projects you've built, and how you teach..."
                  className="w-full rounded-xl border-2 border-black bg-white p-3 text-xs font-bold text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="md">
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Skills & Offerings (Teach & Learn) */}
      {activeTab === 'skills' && (
        <div className="space-y-6">
          {/* Dual-Role Callout Banner */}
          <div className="p-4 bg-[#FFDE59] border-2 border-black rounded-2xl shadow-[3px_3px_0px_0px_#000] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center shrink-0 shadow-[1px_1px_0px_0px_#000]">
                <Sparkles className="w-5 h-5 text-[#FFDE59]" />
              </div>
              <div>
                <h4 className="text-xs font-black text-black uppercase tracking-wider">
                  You Can Teach What You Know & Learn What You Don't
                </h4>
                <p className="text-xs text-black font-medium">
                  SkillSwap lets any user list teaching offerings, host 1-on-1 sessions, and book sessions with other experts.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAddSkillModalOpen(true)}
              className="px-4 py-2 bg-black text-white rounded-xl text-xs font-black border-2 border-black shadow-[2px_2px_0px_0px_#000] hover:bg-slate-800 whitespace-nowrap self-stretch sm:self-auto"
            >
              + Offer a New Skill
            </button>
          </div>

          {/* Teaching Offerings */}
          <div className="rounded-2xl border-2 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-black">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-200 text-black border border-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                    ⚡ As a Teacher
                  </span>
                  <h3 className="text-lg font-black text-black">Skills You Offer (Teaching)</h3>
                </div>
                <p className="text-xs text-slate-600 font-medium mt-0.5">
                  Your active courses and sessions listed on the SkillSwap Marketplace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddSkillModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffe680]"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>List New Skill</span>
              </button>
            </div>

            {mySkills && mySkills.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mySkills.map((sk: any) => (
                  <div
                    key={sk._id}
                    className="rounded-2xl border-2 border-black p-5 space-y-3 bg-[#FAF8F5] shadow-[3px_3px_0px_0px_#000] hover:shadow-[5px_5px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded bg-white text-black border border-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                        {sk.category}
                      </span>
                      <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-black shadow-[1px_1px_0px_0px_#000]">
                        ⚡ {sk.hourlyRateCredits} Credits / session
                      </span>
                    </div>

                    <h4 className="font-black text-black text-sm">{sk.title}</h4>
                    <p className="text-xs text-slate-700 line-clamp-2 font-medium">{sk.description}</p>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-300 text-[11px] font-bold text-slate-600">
                      <span>Level: <strong className="text-black uppercase">{sk.level}</strong></span>
                      <span>{sk.totalSessions || 0} Sessions Conducted</span>
                    </div>

                    {/* Teaching Card Actions */}
                    <div className="pt-2 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-500">
                        Status: <span className="text-emerald-700 font-extrabold">Active Listing</span>
                      </span>

                      <Link to="/sessions">
                        <span className="text-xs font-black text-black hover:text-emerald-700 underline">
                          View in Sessions →
                        </span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center space-y-3 rounded-2xl bg-[#FAF8F5] border-2 border-dashed border-black">
                <Sparkles className="w-8 h-8 text-black mx-auto stroke-[2.5]" />
                <h4 className="text-sm font-black text-black">You haven't listed any teaching skills yet</h4>
                <p className="text-xs text-slate-600 font-medium max-w-sm mx-auto">
                  Offer a skill you're confident in! Earn credits from learners and build your mentorship portfolio.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAddSkillModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffe680]"
                >
                  List Your First Skill
                </button>
              </div>
            )}
          </div>

          {/* Learning Goals (Skills Wanted) */}
          <div className="rounded-2xl border-2 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000] space-y-5">
            <div className="pb-3 border-b-2 border-black">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-sky-200 text-black border border-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                  🎓 As a Learner
                </span>
                <h3 className="text-lg font-black text-black">Skills You Want to Learn</h3>
              </div>
              <p className="text-xs text-slate-600 font-medium mt-0.5">
                Our AI recommendation engine uses your learning goals to match you with the best mentors.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Next.js, Kubernetes, Distributed Systems, UI/UX..."
                  value={newSkillWanted}
                  onChange={(e) => setNewSkillWanted(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkillWanted())}
                  className="flex-1 px-3 py-2 bg-white border-2 border-black rounded-xl text-xs font-bold text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
                />
                <button
                  type="button"
                  onClick={handleAddSkillWanted}
                  className="px-4 py-2 bg-black text-white border-2 border-black rounded-xl text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-slate-800"
                >
                  Add Goal
                </button>
              </div>

              {/* Badges list */}
              <div className="flex flex-wrap gap-2 pt-1">
                {(user.skillsWanted || []).length > 0 ? (
                  user.skillsWanted?.map((sk, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF8F5] text-black border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000]"
                    >
                      <span>{sk}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkillWanted(sk)}
                        className="text-slate-500 hover:text-rose-600"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic">No learning goals added yet. Type a topic above to add one.</p>
                )}
              </div>

              <div className="pt-2">
                <Link to="/explore">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black text-black hover:text-emerald-700 underline">
                    <span>Browse Mentors for these Skills on Marketplace</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Experience & Education */}
      {activeTab === 'experience' && (
        <Card>
          <CardHeader>
            <CardTitle>Professional Credentials</CardTitle>
            <CardDescription>
              Build credibility by highlighting your past industry experience and education
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-5 rounded-2xl bg-[#FAF8F5] border-2 border-black text-xs font-medium text-black space-y-2 shadow-[3px_3px_0px_0px_#000]">
              <div className="flex items-center gap-2 font-black text-black">
                <Briefcase className="w-4 h-4 text-black stroke-[2.5]" />
                <span className="uppercase tracking-wider">Verified Indian Tech Credentials</span>
              </div>
              <p className="text-slate-700 font-bold">
                Connect your engineering background (IITs, NITs, BITS, Mumbai University, DTU) and experience at top Indian tech companies (Flipkart, Razorpay, Swiggy, Zomato, CRED) to gain verified mentor status.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 4: Achievements & Badges */}
      {activeTab === 'achievements' && (
        <div className="space-y-6">
          <GamificationWidget summary={gamificationSummary} />

          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>SkillSwap Achievement Badges</CardTitle>
                  <CardDescription>
                    Unlock badges to earn bonus XP and showcase your peer learning prestige
                  </CardDescription>
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {['all', 'learning', 'mentorship', 'milestone', 'community'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setBadgeCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black capitalize transition-all border-2 border-black ${
                        badgeCategoryFilter === cat
                          ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                          : 'bg-white text-black hover:bg-[#FFDE59] shadow-[1px_1px_0px_0px_#000]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isBadgesLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-44 rounded-2xl bg-white border-2 border-black animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {(badgesList || [])
                    .filter((b) => badgeCategoryFilter === 'all' || b.category === badgeCategoryFilter)
                    .map((badge) => {
                      return (
                        <div
                          key={badge._id}
                          className={`rounded-2xl p-5 border-2 border-black flex flex-col justify-between transition-all ${
                            badge.isUnlocked
                              ? 'bg-white shadow-[4px_4px_0px_0px_#000] hover:shadow-[6px_6px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px]'
                              : 'bg-[#FAF8F5] border-dashed border-black/60 opacity-60 grayscale hover:grayscale-0'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <div
                                className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg border-2 border-black ${
                                  badge.isUnlocked
                                    ? 'bg-[#FFDE59] text-black shadow-[2px_2px_0px_0px_#000]'
                                    : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                <AwardIcon className="w-6 h-6 stroke-[2.5]" />
                              </div>

                              <span
                                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase border border-black ${
                                  badge.isUnlocked
                                    ? 'bg-emerald-200 text-black shadow-[1px_1px_0px_0px_#000]'
                                    : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                {badge.isUnlocked ? 'Unlocked' : 'Locked'}
                              </span>
                            </div>

                            <div>
                              <h4 className="font-black text-sm text-black leading-snug">
                                {badge.title}
                              </h4>
                              <p className="text-xs text-slate-600 mt-1 line-clamp-2 font-bold">
                                {badge.description}
                              </p>
                            </div>
                          </div>

                          <div className="pt-4 border-t-2 border-black flex items-center justify-between text-xs mt-3">
                            <span className="font-black text-emerald-800">+{badge.xpReward} XP</span>
                            <span className="text-[10px] text-black font-black uppercase tracking-wider bg-[#FAF8F5] px-2 py-0.5 rounded border border-black">
                              {badge.category}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 5: Verified Certificates */}
      {activeTab === 'certificates' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <AwardIcon className="w-5 h-5 text-black stroke-[2.5]" /> Verified Skill Certificates
                  </CardTitle>
                  <CardDescription>
                    Cryptographically authenticated credentials earned through peer mentorship and collaborative project mastery
                  </CardDescription>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FFDE59] text-black border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000]">
                  <ShieldCheck className="w-4 h-4 text-black stroke-[2.5]" />
                  <span>{certificatesList.length} Earned</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isCertificatesLoading ? (
                <div className="py-12 text-center text-xs font-bold text-slate-600">Loading verified certificates...</div>
              ) : certificatesList.length === 0 ? (
                <div className="py-12 text-center space-y-3 rounded-2xl bg-[#FAF8F5] border-2 border-dashed border-black p-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFDE59] text-black border-2 border-black flex items-center justify-center mx-auto shadow-[2px_2px_0px_0px_#000]">
                    <AwardIcon className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <h4 className="font-black text-sm text-black">No Certificates Earned Yet</h4>
                  <p className="text-xs text-slate-700 font-bold max-w-sm mx-auto">
                    Complete 1-on-1 mentorship sessions and receive a 4+ star evaluation to automatically receive an official cryptographically verified digital credential.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {certificatesList.map((cert) => (
                    <div
                      key={cert._id}
                      className="relative rounded-2xl border-2 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000] space-y-4 hover:shadow-[6px_6px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-black bg-[#FFDE59] border border-black px-2.5 py-0.5 rounded shadow-[1px_1px_0px_0px_#000]">
                            {cert.category}
                          </span>
                          <h4 className="font-black text-sm text-black mt-2 leading-snug">
                            {cert.skillTitle}
                          </h4>
                          <p className="text-xs text-slate-700 mt-0.5 font-bold">
                            Endorsed by <span className="font-black text-black">{cert.mentor?.name}</span>
                          </p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-[#FFDE59] text-black border-2 border-black flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_#000]">
                          <AwardIcon className="w-5 h-5 stroke-[2.5]" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700 pt-2 border-t-2 border-black font-bold">
                        <div>
                          <span className="text-slate-500 font-medium">Hours Completed:</span>
                          <div className="font-black text-black">{cert.hoursCompleted} hrs</div>
                        </div>
                        <div>
                          <span className="text-slate-500 font-medium">Issued On:</span>
                          <div className="font-black text-black">{new Date(cert.issueDate).toLocaleDateString()}</div>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <span className="font-mono text-[11px] text-black font-black bg-[#FAF8F5] border border-black px-2.5 py-1 rounded shadow-[1px_1px_0px_0px_#000]">
                          {cert.certificateCode}
                        </span>
                        <a
                          href={`/verify/${cert.certificateCode}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-black text-black hover:text-emerald-700 underline"
                        >
                          <span>View Credential</span>
                          <ExternalLink className="w-3.5 h-3.5 stroke-[2.5]" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Reusable Skill Creation & Session Offering Modal */}
      <CreateSkillModal
        isOpen={isAddSkillModalOpen}
        onClose={() => setIsAddSkillModalOpen(false)}
        onSuccess={() => {
          refetchMySkills();
          setSuccessMsg('Skill offering successfully published to the SkillSwap Marketplace!');
          setTimeout(() => setSuccessMsg(null), 3000);
        }}
      />
    </div>
  );
};
