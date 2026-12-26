import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, Star, MapPin, CheckCircle2, Users, ArrowRight, Sparkles } from 'lucide-react';
import { api } from '../../api/client';
import { Avatar } from '../../components/common/Avatar';
import { Input } from '../../components/common/Input';
import { Skeleton } from '../../components/common/Skeleton';

export const MentorDirectoryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['mentors-list', searchTerm, selectedSkill],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedSkill) params.append('skill', selectedSkill);

      const res = await api.get(`/users/mentors?${params.toString()}`);
      return res.data?.data as any[];
    },
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-slate-950 text-black dark:text-slate-100 py-8 px-4 sm:px-6 lg:px-8 font-sans transition-colors">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Banner */}
        <div className="border-[3.5px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 rounded-2xl p-8 sm:p-10 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#1e293b]">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md bg-[#FFDE59] border-2 border-black text-black text-xs font-mono font-black uppercase shadow-[2px_2px_0px_0px_#000]">
              <Users className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>VERIFIED PEER MENTOR DIRECTORY</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-black dark:text-white">
              Find Mentors Ready to Teach
            </h1>
            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
              Connect directly with verified software architects, AI researchers, and design leaders across Bengaluru, Mumbai, and Pune.
              Book 1-on-1 sessions using peer barter credits with zero platform fees.
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 border-2 border-black dark:border-slate-700 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#1e293b] flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Search mentors by name, company, or headline..."
              leftIcon={<Search className="w-4 h-4 text-black dark:text-slate-300" />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-72">
            <Input
              placeholder="Filter by skill (e.g. React, PyTorch)..."
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
            />
          </div>
        </div>

        {/* Mentors Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-[4px_4px_0px_0px_#000]">
                <div className="flex items-center gap-4">
                  <Skeleton variant="circular" width={52} height={52} />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton height={16} width="70%" />
                    <Skeleton height={12} width="40%" />
                  </div>
                </div>
                <Skeleton height={30} />
                <Skeleton height={20} width="60%" />
              </div>
            ))}
          </div>
        ) : data && data.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((mentor) => (
              <div
                key={mentor._id}
                className="rounded-2xl border-[3px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#1e293b] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_0px_#000] dark:hover:shadow-[8px_8px_0px_0px_#334155] transition-all group"
              >
                <div className="space-y-4">
                  {/* Top Bar: Avatar, Details & Rating */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={mentor.name} src={mentor.avatar} size="lg" isOnline={true} />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-black text-sm uppercase text-black dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                            {mentor.name}
                          </h3>
                          {mentor.isVerified && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100 dark:fill-emerald-950" />
                          )}
                        </div>
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 line-clamp-1">
                          {mentor.headline || 'Skill Mentor'}
                        </p>
                        {mentor.location && (
                          <p className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-black dark:text-amber-400" /> {mentor.location}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-[#FFDE59] text-black px-2 py-0.5 rounded-lg text-xs font-mono font-black border-2 border-black shadow-[2px_2px_0px_0px_#000] shrink-0">
                      <Star className="w-3.5 h-3.5 text-black fill-black" />
                      <span>{mentor.ratingAvg?.toFixed(1) || '5.0'}</span>
                    </div>
                  </div>

                  {/* Bio snippet */}
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {mentor.bio || 'Experienced mentor ready to guide learners through hands-on technical concepts.'}
                  </p>

                  {/* Skills Offered */}
                  {mentor.skillsOffered && mentor.skillsOffered.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-mono font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                        Expertise Areas:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {mentor.skillsOffered.slice(0, 3).map((sk: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded border border-black dark:border-slate-600 bg-[#FAF8F5] dark:bg-slate-800 text-[10px] font-mono font-bold uppercase shadow-[1px_1px_0px_0px_#000]"
                          >
                            {sk}
                          </span>
                        ))}
                        {mentor.skillsOffered.length > 3 && (
                          <span className="text-[10px] font-mono font-bold text-slate-600 dark:text-slate-400 self-center">
                            +{mentor.skillsOffered.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Action */}
                <div className="pt-4 mt-5 border-t-2 border-black/10 dark:border-slate-800 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                    <strong className="text-black dark:text-white font-black">{mentor.sessionsCompleted || 0}</strong> sessions conducted
                  </span>

                  <Link
                    to={`/mentors/${mentor._id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-black bg-[#FFDE59] text-black font-black text-xs uppercase shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all"
                  >
                    <span>View Profile</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border-[3px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center space-y-4 max-w-lg mx-auto shadow-[6px_6px_0px_0px_#000]">
            <p className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">
              No mentors match your current search query.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedSkill('');
              }}
              className="px-4 py-2 rounded-xl border-2 border-black bg-[#FFDE59] text-black font-black text-xs uppercase shadow-[2px_2px_0px_0px_#000]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
