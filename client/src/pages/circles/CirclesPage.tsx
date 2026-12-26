import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Calendar,
  Coins,
  Sparkles,
  Plus,
  CheckCircle2,
  AlertCircle,
  Search,
  ShieldCheck,
  Star,
  ArrowRight,
  TrendingUp,
  XCircle,
  HelpCircle,
  Check,
  Zap,
  Repeat
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/common/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Avatar } from '../../components/common/Avatar';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { MentorCircleItem, CircleSubscriptionItem } from '../../types/circle';
import { SKILL_CATEGORIES } from '../../types/skill';

export const CirclesPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'browse' | 'my-subs' | 'mentor'>('browse');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCircleForSub, setSelectedCircleForSub] = useState<MentorCircleItem | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form states for creating a circle
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(SKILL_CATEGORIES[0] || 'Programming');
  const [monthlyCredits, setMonthlyCredits] = useState<number>(35);
  const [maxMembers, setMaxMembers] = useState<number>(10);
  const [perksText, setPerksText] = useState(
    '2 Dedicated 1:1 Sessions / Month\nPriority Code Review (48h SLA)\nPrivate Slack / Channel Access\nArchitecture Blueprint Reviews'
  );

  // 1. Fetch Circles Catalog
  const { data: circles = [], isLoading: isLoadingCircles } = useQuery<MentorCircleItem[]>({
    queryKey: ['circles', selectedCategory, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (searchQuery) params.append('search', searchQuery);
      const res = await api.get(`/circles?${params.toString()}`);
      return res.data?.data || [];
    },
  });

  // 2. Fetch My Subscriptions
  const { data: mySubscriptions = [], isLoading: isLoadingSubs } = useQuery<CircleSubscriptionItem[]>({
    queryKey: ['my-subscriptions'],
    queryFn: async () => {
      const res = await api.get('/circles/my-subscriptions');
      return res.data?.data || [];
    },
    enabled: !!user,
  });

  // 3. Fetch Mentor Dashboard
  const { data: mentorDashboard, isLoading: isLoadingMentorDash } = useQuery({
    queryKey: ['mentor-circle-dashboard'],
    queryFn: async () => {
      const res = await api.get('/circles/mentor-dashboard');
      return res.data?.data;
    },
    enabled: !!user && (user.role === 'mentor' || user.role === 'admin'),
  });

  // Subscribe Mutation
  const subscribeMutation = useMutation({
    mutationFn: async (circleId: string) => {
      const res = await api.post(`/circles/${circleId}/subscribe`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['circles'] });
      queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] });
      refreshUser();
      setSelectedCircleForSub(null);
    },
  });

  // Cancel Subscription Mutation
  const cancelMutation = useMutation({
    mutationFn: async (subId: string) => {
      const res = await api.post(`/circles/subscriptions/${subId}/cancel`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['mentor-circle-dashboard'] });
    },
  });

  // Create Circle Mutation
  const createCircleMutation = useMutation({
    mutationFn: async () => {
      const perks = perksText
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean);

      const res = await api.post('/circles', {
        title,
        description,
        category,
        monthlyCredits,
        maxMembers,
        perks,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['circles'] });
      queryClient.invalidateQueries({ queryKey: ['mentor-circle-dashboard'] });
      setIsCreateModalOpen(false);
      setTitle('');
      setDescription('');
    },
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero Section */}
        <div className="rounded-3xl bg-white border-2 border-black p-8 sm:p-12 shadow-[6px_6px_0px_0px_#000]">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000]">
              <Repeat className="w-3.5 h-3.5 stroke-[2.5]" /> Recurring Mentorship Retainer Circles
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-black uppercase">
              Unlock Continuous, High-Impact 1:1 Guidance
            </h1>
            <p className="text-sm sm:text-base text-slate-700 font-bold leading-relaxed">
              Join exclusive monthly retainer circles led by verified senior engineering leaders.
              Enjoy bi-weekly deep dives, asynchronous code reviews, private cohort discussion, and priority scheduling.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {user?.role === 'mentor' && (
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-black text-white hover:bg-slate-800 text-xs font-black border-2 border-black shadow-[3px_3px_0px_0px_#000] flex items-center gap-2"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Host Retainer Circle
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('browse')}
            className={`px-4 py-2 rounded-xl text-xs font-black border-2 transition-all flex items-center gap-2 ${
              activeTab === 'browse' ? 'bg-black text-white border-black shadow-[3px_3px_0px_0px_#000]'
                : 'bg-white text-black border-black hover:bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000]'
            }`}
          >
            <Search className="w-3.5 h-3.5 stroke-[2.5]" /> Discover Circles
          </button>

          {user && (
            <button
              type="button"
              onClick={() => setActiveTab('my-subs')}
              className={`px-4 py-2 rounded-xl text-xs font-black border-2 transition-all flex items-center gap-2 ${
                activeTab === 'my-subs' ? 'bg-black text-white border-black shadow-[3px_3px_0px_0px_#000]'
                  : 'bg-white text-black border-black hover:bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" /> My Subscriptions ({mySubscriptions.length})
            </button>
          )}

          {user && (user.role === 'mentor' || user.role === 'admin') && (
            <button
              type="button"
              onClick={() => setActiveTab('mentor')}
              className={`px-4 py-2 rounded-xl text-xs font-black border-2 transition-all flex items-center gap-2 ${
                activeTab === 'mentor' ? 'bg-black text-white border-black shadow-[3px_3px_0px_0px_#000]'
                  : 'bg-white text-black border-black hover:bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000]'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 stroke-[2.5]" /> Mentor Revenue Hub
            </button>
          )}
        </div>

        {/* TAB 1: Browse Circles */}
        {activeTab === 'browse' && (
          <div className="space-y-6">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_#000]">
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase whitespace-nowrap transition-all border-2 border-black ${
                    selectedCategory === 'all' ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                      : 'bg-white text-black hover:bg-[#FFDE59] shadow-[1px_1px_0px_0px_#000]'
                  }`}
                >
                  All Categories
                </button>
                {SKILL_CATEGORIES.slice(0, 5).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase whitespace-nowrap transition-all border-2 border-black ${
                      selectedCategory === cat ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                        : 'bg-white text-black hover:bg-[#FFDE59] shadow-[1px_1px_0px_0px_#000]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Input
                  placeholder="Search mentor or circle..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  leftIcon={<Search className="w-4 h-4 text-black" />}
                />
              </div>
            </div>

            {/* Circles Grid */}
            {isLoadingCircles ? (
              <div className="py-12 text-center text-xs font-black text-black uppercase">Loading Retainer Circles...</div>
            ) : circles.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-3xl border-2 border-dashed border-black space-y-3">
                <Repeat className="w-10 h-10 text-black mx-auto stroke-[2.5]" />
                <h3 className="text-sm font-black text-black">No Retainer Circles Found</h3>
                <p className="text-xs text-slate-700 font-bold">Check back soon or try another filter category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {circles.map((circle) => (
                  <div
                    key={circle._id}
                    className="flex flex-col border-2 border-black rounded-3xl overflow-hidden bg-white shadow-[4px_4px_0px_0px_#000] hover:shadow-[6px_6px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all group"
                  >
                    <div className="p-6 pb-4 border-b-2 border-black bg-[#FAF8F5]">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-black uppercase tracking-wider text-black bg-[#FFDE59] border border-black px-2.5 py-0.5 rounded shadow-[1px_1px_0px_0px_#000]">
                          {circle.category}
                        </span>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-black text-black text-xs font-black shadow-[1px_1px_0px_0px_#000]">
                          <Coins className="w-3.5 h-3.5 text-black" /> {circle.monthlyCredits} cr / mo
                        </div>
                      </div>
                      <h3 className="text-base font-black text-black leading-snug">
                        {circle.title}
                      </h3>
                      <p className="text-xs text-slate-700 line-clamp-2 mt-1 font-medium">
                        {circle.description}
                      </p>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      {/* Mentor Lead */}
                      <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF8F5] border-2 border-black">
                        <Avatar name={circle.mentor.name} src={circle.mentor.avatar} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-black truncate">{circle.mentor.name}</p>
                          <p className="text-[10px] text-slate-600 font-bold truncate">{circle.mentor.headline || 'Verified Mentor'}</p>
                        </div>
                        <div className="flex items-center gap-1 text-xs font-black text-black">
                          <Star className="w-3.5 h-3.5 fill-[#FFDE59] text-black" /> {circle.mentor.ratingAvg?.toFixed(1) || '5.0'}
                        </div>
                      </div>

                      {/* Perk Highlights */}
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-black uppercase tracking-wider text-black">
                          Monthly Subscriber Perks
                        </p>
                        <ul className="space-y-1">
                          {circle.perks.slice(0, 3).map((perk, idx) => (
                            <li key={idx} className="text-xs text-slate-800 font-medium flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-black stroke-[3] shrink-0 mt-0.5" />
                              <span className="truncate">{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Capacity Indicator & Action */}
                      <div className="pt-3 border-t-2 border-black space-y-3">
                        <div className="flex justify-between items-center text-[11px] font-bold text-black">
                          <span>Cohort Capacity</span>
                          <span className="font-black">
                            {circle.activeSubscribers} / {circle.maxMembers} Members
                          </span>
                        </div>
                        <div className="w-full h-3 bg-[#FAF8F5] rounded-full border-2 border-black overflow-hidden p-0.5">
                          <div
                            className="h-full bg-[#FFDE59] rounded-full transition-all"
                            style={{ width: `${Math.min(100, (circle.activeSubscribers / circle.maxMembers) * 100)}%` }}
                          />
                        </div>

                        {circle.seatsLeft === 0 ? (
                          <button disabled className="w-full text-xs font-black py-2 rounded-xl bg-slate-200 border-2 border-black text-slate-600">
                            Circle Full (Join Waitlist)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedCircleForSub(circle)}
                            className="w-full bg-[#FFDE59] hover:bg-[#ffe680] text-black border-2 border-black font-black text-xs py-2 shadow-[2px_2px_0px_0px_#000] rounded-xl hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_#000] transition-all"
                          >
                            Subscribe to Circle ({circle.monthlyCredits} cr/mo)
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: My Subscriptions */}
        {activeTab === 'my-subs' && (
          <div className="space-y-4">
            {isLoadingSubs ? (
              <div className="py-12 text-center text-xs font-black text-black uppercase">Loading Subscriptions...</div>
            ) : mySubscriptions.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-3xl border-2 border-dashed border-black space-y-3">
                <CheckCircle2 className="w-10 h-10 text-black mx-auto stroke-[2.5]" />
                <h3 className="text-sm font-black text-black">No Active Circle Subscriptions</h3>
                <p className="text-xs text-slate-700 font-bold">Browse and subscribe to an ongoing mentorship retainer circle above.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {mySubscriptions.map((sub) => (
                  <div key={sub._id} className="p-6 border-2 border-black rounded-2xl bg-white shadow-[4px_4px_0px_0px_#000]">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <Avatar name={sub.mentor.name} src={sub.mentor.avatar} size="md" />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-black text-black text-sm">{sub.circle?.title || 'Mentorship Circle'}</h4>
                            <span className="px-2 py-0.5 rounded border border-black bg-emerald-200 text-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                              {sub.status.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 font-bold mt-0.5">
                            Mentor: <span className="text-black font-black">{sub.mentor.name}</span> • {sub.monthlyCredits} credits / month
                          </p>
                          <p className="text-[11px] text-slate-600 font-medium mt-1">
                            Current Period: {new Date(sub.currentPeriodStart).toLocaleDateString()} to {new Date(sub.currentPeriodEnd).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Link to="/community">
                          <button type="button" className="px-3.5 py-1.5 rounded-xl bg-white border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-slate-100">
                            Circle Channel
                          </button>
                        </Link>
                        {sub.status === 'active' && (
                          <button
                            type="button"
                            onClick={() => cancelMutation.mutate(sub._id)}
                            className="px-3.5 py-1.5 rounded-xl bg-rose-100 border-2 border-black text-xs font-black text-rose-950 shadow-[2px_2px_0px_0px_#000] hover:bg-rose-200"
                          >
                            Cancel Renewal
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Mentor Revenue Hub */}
        {activeTab === 'mentor' && mentorDashboard && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-6 bg-[#FFDE59] border-2 border-black text-black rounded-2xl shadow-[4px_4px_0px_0px_#000]">
                <p className="text-xs uppercase font-black tracking-wider text-black">Monthly Recurring Credits (MRC)</p>
                <h3 className="text-3xl font-black mt-1">{mentorDashboard.monthlyRecurringCredits}</h3>
                <p className="text-xs text-black font-bold mt-1">Predictable monthly credit earnings</p>
              </div>

              <div className="p-6 bg-white border-2 border-black rounded-2xl shadow-[4px_4px_0px_0px_#000]">
                <p className="text-xs uppercase font-black tracking-wider text-slate-600">Active Subscribers</p>
                <h3 className="text-3xl font-black text-black mt-1">{mentorDashboard.totalSubscribers}</h3>
                <p className="text-xs text-slate-700 font-bold mt-1">Engaged long-term mentees</p>
              </div>

              <div className="p-6 bg-white border-2 border-black rounded-2xl shadow-[4px_4px_0px_0px_#000]">
                <p className="text-xs uppercase font-black tracking-wider text-slate-600">Circles Managed</p>
                <h3 className="text-3xl font-black text-black mt-1">{mentorDashboard.circles.length}</h3>
                <p className="text-xs text-slate-700 font-bold mt-1">Max 2 active circles</p>
              </div>
            </div>

            {/* Subscriber Roster */}
            <div className="border-2 border-black rounded-2xl overflow-hidden bg-white shadow-[4px_4px_0px_0px_#000]">
              <div className="border-b-2 border-black p-4 bg-[#FAF8F5]">
                <h4 className="text-sm font-black text-black uppercase">Active Subscriber Roster</h4>
              </div>
              <div className="p-0">
                {mentorDashboard.activeSubscriptions.length === 0 ? (
                  <div className="p-8 text-center text-xs font-bold text-slate-600">No active subscribers yet.</div>
                ) : (
                  <div className="divide-y-2 divide-black">
                    {mentorDashboard.activeSubscriptions.map((sub: any) => (
                      <div key={sub._id} className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar name={sub.learner.name} src={sub.learner.avatar} size="sm" />
                          <div>
                            <p className="text-xs font-black text-black">{sub.learner.name}</p>
                            <p className="text-[11px] text-slate-600 font-bold">{sub.learner.email} • Circle: {sub.circle?.title}</p>
                          </div>
                        </div>
                        <span className="text-xs font-black text-black bg-[#FFDE59] px-2.5 py-1 rounded-xl border border-black shadow-[1px_1px_0px_0px_#000]">
                          +{sub.monthlyCredits} cr / mo
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Subscription Confirmation Modal */}
      {selectedCircleForSub && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedCircleForSub(null)}
          title="Confirm Retainer Circle Subscription"
        >
          <div className="space-y-4 pt-2">
            <p className="text-xs text-slate-700 font-bold leading-relaxed">
              You are subscribing to <strong className="text-black font-black">{selectedCircleForSub.title}</strong> led by{' '}
              <strong className="text-black font-black">{selectedCircleForSub.mentor.name}</strong>.
            </p>

            <div className="p-4 rounded-2xl bg-[#FAF8F5] border-2 border-black space-y-2 text-xs text-black shadow-[2px_2px_0px_0px_#000]">
              <div className="flex justify-between font-black">
                <span>Monthly Retainer Charge:</span>
                <span className="bg-[#FFDE59] px-2 py-0.5 rounded border border-black">{selectedCircleForSub.monthlyCredits} Credits / Month</span>
              </div>
              <p className="text-[11px] text-slate-700 font-bold">
                • 30-day access starts immediately upon confirmation.
                <br />
                • You may cancel anytime to stop renewal at the end of the billing cycle.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                className="px-4 py-2 rounded-xl bg-white border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-slate-100"
                onClick={() => setSelectedCircleForSub(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => subscribeMutation.mutate(selectedCircleForSub._id)}
                disabled={subscribeMutation.isPending}
                className="px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffe680]"
              >
                {subscribeMutation.isPending ? 'Processing...' : 'Confirm Subscription'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Host Retainer Circle Modal */}
      {isCreateModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create Mentorship Retainer Circle"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createCircleMutation.mutate();
            }}
            className="space-y-4 pt-2"
          >
            <Input
              label="Circle Title"
              placeholder="e.g. Distributed Systems & High-Scale Architecture Circle"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div>
              <label className="text-xs font-black uppercase tracking-wider text-black block mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                required
                placeholder="What will members master during their monthly subscription?"
                className="w-full rounded-xl border-2 border-black bg-white p-2.5 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:ring-2 focus:ring-[#FFDE59]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-black block mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border-2 border-black p-2 text-xs font-bold text-black bg-white shadow-[2px_2px_0px_0px_#000]"
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Monthly Credits"
                type="number"
                min={10}
                max={500}
                value={monthlyCredits}
                onChange={(e) => setMonthlyCredits(Number(e.target.value))}
                required
              />
            </div>

            <div>
              <label className="text-xs font-black uppercase tracking-wider text-black block mb-1">Monthly Member Perks (1 per line)</label>
              <textarea
                value={perksText}
                onChange={(e) => setPerksText(e.target.value)}
                rows={4}
                required
                className="w-full rounded-xl border-2 border-black bg-white p-2.5 text-xs font-bold text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none focus:ring-2 focus:ring-[#FFDE59] font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t-2 border-black">
              <button
                type="button"
                className="px-4 py-2 rounded-xl bg-white border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-slate-100"
                onClick={() => setIsCreateModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createCircleMutation.isPending}
                className="px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffe680]"
              >
                {createCircleMutation.isPending ? 'Publishing...' : 'Launch Retainer Circle'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
