import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Calendar,
  Clock,
  Coins,
  Sparkles,
  Plus,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Star,
  ArrowRight,
  ShieldCheck,
  Tag,
  BookOpen,
  LogIn,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar } from '../../components/common/Avatar';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { WorkshopItem } from '../../types/workshop';
import { SKILL_CATEGORIES } from '../../types/skill';

export const WorkshopsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isHostModalOpen, setIsHostModalOpen] = useState(false);
  const [selectedWorkshopForBooking, setSelectedWorkshopForBooking] = useState<WorkshopItem | null>(null);

  // Host form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Programming');
  const [description, setDescription] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [startTime, setStartTime] = useState('18:00');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [ticketCredits, setTicketCredits] = useState(15);
  const [maxAttendees, setMaxAttendees] = useState(10);
  const [tags, setTags] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Feedback states
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Fetch Workshops
  const { data: workshopsData, isLoading } = useQuery({
    queryKey: ['workshops-list', selectedCategory, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (searchQuery) params.append('search', searchQuery);

      const res = await api.get(`/workshops?${params.toString()}`);
      return res.data?.data?.workshops as WorkshopItem[];
    },
  });

  // Create Workshop Mutation
  const createWorkshopMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/workshops', {
        title,
        category,
        description,
        scheduledDate,
        startTime,
        durationMinutes,
        ticketCredits,
        maxAttendees,
        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workshops-list'] });
      setIsHostModalOpen(false);
      setTitle('');
      setDescription('');
      setScheduledDate('');
      setTags('');
      setSuccessBanner('Masterclass workshop scheduled successfully and listed in the catalog!');
      setTimeout(() => setSuccessBanner(null), 4000);
    },
    onError: (err: any) => {
      setFormError(err?.response?.data?.message || 'Failed to create workshop');
    },
  });

  // Book Ticket Mutation
  const bookTicketMutation = useMutation({
    mutationFn: async (workshopId: string) => {
      const res = await api.post(`/workshops/${workshopId}/book`, {});
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['workshops-list'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-info'] });
      refreshUser();
      setSelectedWorkshopForBooking(null);
      setSuccessBanner(data?.message || 'Seat reserved successfully!');
      setTimeout(() => setSuccessBanner(null), 4000);
    },
    onError: (err: any) => {
      setBookingError(err?.response?.data?.message || 'Failed to reserve seat');
    },
  });

  const workshops = workshopsData || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border-[3.5px] border-black dark:border-slate-700 p-6 sm:p-10 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#334155] flex flex-col md:flex-row items-center justify-between gap-6 transition-colors">
        <div className="space-y-3 text-center md:text-left max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FFDE59] text-black text-xs font-mono font-black uppercase border-2 border-black shadow-[2px_2px_0px_0px_#000]">
            <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" /> Cohort-Based Collaborative Learning
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-black dark:text-white uppercase">
            Group Masterclasses & Workshops
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-bold leading-relaxed">
            Learn complex systems alongside small peer cohorts. Pool credits to attend intensive 90-minute live interactive sessions hosted by top industry mentors.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => setIsHostModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-black text-white hover:bg-slate-800 text-xs font-black uppercase border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Host a Workshop</span>
            </button>
          ) : (
            <Link
              to="/login"
              state={{ from: { pathname: '/workshops' } }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFDE59] text-black text-xs font-black uppercase border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all cursor-pointer"
            >
              <LogIn className="w-4 h-4 stroke-[2.5]" />
              <span>Sign In to Host & Join</span>
            </Link>
          )}
        </div>
      </div>

      {/* Feedback Alerts */}
      {successBanner && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-100 border-2 border-black p-4 text-xs font-black text-emerald-950 shadow-[3px_3px_0px_0px_#000]">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 stroke-[2.5]" />
          <span>{successBanner}</span>
        </div>
      )}

      {bookingError && (
        <div className="flex items-center gap-2 rounded-2xl bg-rose-100 border-2 border-black p-4 text-xs font-black text-rose-950 shadow-[3px_3px_0px_0px_#000]">
          <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 stroke-[2.5]" />
          <span>{bookingError}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase transition-all whitespace-nowrap border-2 border-black cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                : 'bg-white dark:bg-slate-900 text-black dark:text-white hover:bg-[#FFDE59] hover:text-black shadow-[1px_1px_0px_0px_#000]'
            }`}
          >
            All Disciplines
          </button>
          {SKILL_CATEGORIES.slice(0, 6).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase transition-all whitespace-nowrap border-2 border-black cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-black text-white shadow-[2px_2px_0px_0px_#000]'
                  : 'bg-white dark:bg-slate-900 text-black dark:text-white hover:bg-[#FFDE59] hover:text-black shadow-[1px_1px_0px_0px_#000]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Input
            type="text"
            placeholder="Search topics, mentors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4 text-black" />}
          />
        </div>
      </div>

      {/* Workshops Grid */}
      {isLoading ? (
        <div className="py-20 text-center space-y-3">
          <div className="animate-spin h-8 w-8 border-4 border-black border-t-transparent rounded-full mx-auto" />
          <p className="text-xs font-black text-black dark:text-white uppercase">Loading upcoming masterclasses...</p>
        </div>
      ) : workshops.length === 0 ? (
        <div className="py-20 text-center space-y-3 rounded-3xl bg-white dark:bg-slate-900 border-[3.5px] border-black dark:border-slate-700 p-8 shadow-[6px_6px_0px_0px_#000]">
          <div className="w-14 h-14 rounded-2xl bg-[#FFDE59] text-black border-2 border-black flex items-center justify-center mx-auto shadow-[2px_2px_0px_0px_#000]">
            <Users className="w-7 h-7 stroke-[2.5]" />
          </div>
          <h3 className="text-lg font-black uppercase text-black dark:text-white">No Upcoming Workshops in this Category</h3>
          <p className="text-xs text-slate-700 dark:text-slate-300 font-bold max-w-md mx-auto">
            Be the first mentor to host an interactive masterclass, or explore other disciplines.
          </p>
          {user && (
            <button
              type="button"
              onClick={() => setIsHostModalOpen(true)}
              className="mt-2 px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffe680]"
            >
              Host a Masterclass
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workshops.map((w) => {
            const isFull = w.attendees.length >= w.maxAttendees;
            const isRegistered = user && w.attendees.some((a) => a.user?._id?.toString() === user?._id?.toString());
            const isHost = user && w.mentor?._id?.toString() === user?._id?.toString();

            return (
              <div
                key={w._id}
                className="rounded-3xl bg-white dark:bg-slate-900 border-[3.5px] border-black dark:border-slate-700 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#334155] p-6 flex flex-col justify-between space-y-5 hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all group"
              >
                <div className="space-y-3">
                  {/* Category & Ticket Price Header */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-black bg-[#FFDE59] border border-black px-2.5 py-0.5 rounded shadow-[1px_1px_0px_0px_#000]">
                      {w.category}
                    </span>
                    <div className="flex items-center gap-1 font-black text-xs text-black bg-[#FAF8F5] border border-black px-2.5 py-0.5 rounded shadow-[1px_1px_0px_0px_#000]">
                      <Coins className="w-3.5 h-3.5 text-black" />
                      <span>{w.ticketCredits} Credits</span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-base font-black uppercase text-black dark:text-white leading-snug">
                      {w.title}
                    </h3>
                    <p className="text-xs text-slate-700 dark:text-slate-300 mt-1.5 line-clamp-3 font-medium leading-relaxed">
                      {w.description}
                    </p>
                  </div>

                  {/* Date & Time Badge */}
                  <div className="flex items-center gap-3 text-xs font-bold text-black bg-[#FAF8F5] p-2.5 rounded-xl border-2 border-black">
                    <span className="flex items-center gap-1 font-bold">
                      <Calendar className="w-3.5 h-3.5 text-black" /> {w.scheduledDate}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-bold">
                      <Clock className="w-3.5 h-3.5 text-black" /> {w.startTime} ({w.durationMinutes}m)
                    </span>
                  </div>

                  {/* Seats Capacity Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1">
                        <Users className="w-3 h-3 text-black dark:text-white" /> Cohort Capacity
                      </span>
                      <span className={`font-black ${isFull ? 'text-rose-700 dark:text-rose-400' : 'text-black dark:text-white'}`}>
                        {w.attendees.length} / {w.maxAttendees} seats filled
                      </span>
                    </div>
                    <div className="h-3 w-full bg-[#FAF8F5] dark:bg-slate-800 rounded-full border-2 border-black overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isFull ? 'bg-rose-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, (w.attendees.length / w.maxAttendees) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Tags */}
                  {w.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {w.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-black px-2 py-0.5 rounded bg-white dark:bg-slate-800 text-black dark:text-white border border-black uppercase"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mentor Footer & Action Button */}
                <div className="pt-4 border-t-2 border-black dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="border-2 border-black rounded-full overflow-hidden shadow-[1px_1px_0px_0px_#000]">
                      <Avatar name={w.mentor?.name} src={w.mentor?.avatar} size="sm" />
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-black uppercase text-black dark:text-white truncate">{w.mentor?.name}</p>
                      <div className="flex items-center gap-1 text-[10px] text-black dark:text-slate-300 font-bold">
                        <Star className="w-3 h-3 fill-[#FFDE59] text-black" />
                        <span>{w.mentor?.ratingAvg?.toFixed(1) || '5.0'}</span>
                      </div>
                    </div>
                  </div>

                  {isHost ? (
                    <span className="text-xs font-black text-black bg-[#FFDE59] px-3 py-1.5 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                      Your Workshop
                    </span>
                  ) : isRegistered ? (
                    <span className="text-xs font-black text-emerald-950 bg-emerald-200 px-3 py-1.5 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_#000] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" /> Registered
                    </span>
                  ) : isFull ? (
                    <span className="text-xs font-black text-slate-500 bg-slate-200 px-3 py-1.5 rounded-xl border-2 border-black">
                      Sold Out
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="px-3.5 py-1.5 bg-[#FFDE59] hover:bg-[#ffe680] text-black font-black text-xs uppercase border-2 border-black rounded-xl shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all cursor-pointer"
                      onClick={() => {
                        setBookingError(null);
                        setSelectedWorkshopForBooking(w);
                      }}
                    >
                      Reserve Seat
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Seat Booking Modal */}
      {selectedWorkshopForBooking && (
        <Modal
          isOpen={!!selectedWorkshopForBooking}
          onClose={() => setSelectedWorkshopForBooking(null)}
          title="Reserve Workshop Seat"
          description={`Confirm your ticket for "${selectedWorkshopForBooking.title}"`}
          maxWidth="md"
        >
          <div className="space-y-4 pt-2">
            <div className="rounded-2xl bg-[#FAF8F5] dark:bg-slate-800 border-2 border-black dark:border-slate-700 p-4 space-y-2 text-xs font-bold text-black dark:text-white shadow-[2px_2px_0px_0px_#000]">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Mentor:</span>
                <span className="font-black text-black dark:text-white">{selectedWorkshopForBooking.mentor?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Date & Time:</span>
                <span className="font-black text-black dark:text-white">
                  {selectedWorkshopForBooking.scheduledDate} at {selectedWorkshopForBooking.startTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">Session Duration:</span>
                <span className="font-black text-black dark:text-white">{selectedWorkshopForBooking.durationMinutes} minutes</span>
              </div>
              <div className="flex justify-between border-t-2 border-black dark:border-slate-700 pt-2 text-sm font-black text-black dark:text-white">
                <span>Ticket Escrow:</span>
                <span className="text-black flex items-center gap-1 bg-[#FFDE59] px-2 py-0.5 rounded border border-black">
                  <Coins className="w-4 h-4 text-black" /> {selectedWorkshopForBooking.ticketCredits} Credits
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-700 dark:text-slate-300 font-bold leading-relaxed">
              Ticket credits are placed into escrow and only transferred to the mentor upon completion of the masterclass.
            </p>

            {user ? (
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  className="w-1/2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border-2 border-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] hover:bg-slate-100 cursor-pointer"
                  onClick={() => setSelectedWorkshopForBooking(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={bookTicketMutation.isPending}
                  className="w-1/2 px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-xs font-black uppercase text-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffe680] cursor-pointer"
                  onClick={() => bookTicketMutation.mutate(selectedWorkshopForBooking._id)}
                >
                  {bookTicketMutation.isPending ? 'Confirming...' : 'Confirm & Reserve'}
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-2">
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border-2 border-black rounded-xl text-xs font-bold text-black dark:text-amber-200">
                  Please sign in or create an account to reserve your seat in this cohort.
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedWorkshopForBooking(null);
                      navigate('/login', { state: { from: { pathname: '/workshops' } } });
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FFDE59] border-2 border-black text-xs font-black uppercase text-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all cursor-pointer text-center"
                  >
                    Sign In to Reserve Seat
                  </button>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Host Workshop Modal */}
      {isHostModalOpen && (
        <Modal
          isOpen={isHostModalOpen}
          onClose={() => setIsHostModalOpen(false)}
          title="Host a Group Masterclass Workshop"
          description="Schedule an interactive cohort session and pool credits from multiple attendees."
          maxWidth="lg"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setFormError(null);
              createWorkshopMutation.mutate();
            }}
            className="space-y-4 pt-2"
          >
            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {formError}
              </div>
            )}

            <Input
              label="Workshop Title"
              placeholder="e.g. Distributed System Patterns & Microservice Idempotency"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase mb-1">Discipline</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-black rounded-xl text-xs font-bold bg-white dark:bg-slate-800"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Date (YYYY-MM-DD)"
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Start Time (IST)"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />

              <Input
                label="Duration (Minutes)"
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                min={30}
                max={180}
                required
              />

              <Input
                label="Ticket (Credits)"
                type="number"
                value={ticketCredits}
                onChange={(e) => setTicketCredits(Number(e.target.value))}
                min={5}
                max={50}
                required
              />
            </div>

            <Input
              label="Max Attendees (Cohort Limit)"
              type="number"
              value={maxAttendees}
              onChange={(e) => setMaxAttendees(Number(e.target.value))}
              min={3}
              max={30}
              required
            />

            <div>
              <label className="block text-xs font-black uppercase mb-1">Description & Prerequisites</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Detail what attendees will build, prerequisites, and learning outcomes..."
                className="w-full px-3 py-2 border-2 border-black rounded-xl text-xs font-medium bg-white dark:bg-slate-800"
                required
              />
            </div>

            <Input
              label="Tags (Comma separated)"
              placeholder="e.g. Distributed Systems, Kafka, Go"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />

            <div className="flex justify-end gap-3 pt-3 border-t-2 border-black">
              <button
                type="button"
                onClick={() => setIsHostModalOpen(false)}
                className="px-4 py-2 rounded-xl border-2 border-black bg-white dark:bg-slate-800 text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createWorkshopMutation.isPending}
                className="px-5 py-2 rounded-xl border-2 border-black bg-[#FFDE59] text-black text-xs font-black uppercase shadow-[3px_3px_0px_0px_#000] hover:bg-[#ffe680]"
              >
                {createWorkshopMutation.isPending ? 'Publishing...' : 'Publish Workshop'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
