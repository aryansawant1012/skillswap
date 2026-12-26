import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Sparkles,
  User,
  BookOpen,
  Users,
  Compass,
  ArrowRight,
  ShieldCheck,
  Code2,
} from 'lucide-react';

interface SearchItem {
  id: string;
  title: string;
  category: 'Skill' | 'Mentor' | 'Workshop' | 'Circle' | 'Tool' | 'Page';
  description: string;
  path: string;
  icon: React.ReactNode;
}

const SEARCH_DATABASE: SearchItem[] = [
  {
    id: 'p-explore',
    title: 'Skill Marketplace',
    category: 'Page',
    description: 'Browse all peer skills available for learning and barter.',
    path: '/explore',
    icon: <Compass className="w-4 h-4 text-amber-500" />,
  },
  {
    id: 'p-mentors',
    title: 'Mentor Directory',
    category: 'Page',
    description: 'Find verified Indian tech mentors across Bengaluru, Mumbai & Pune.',
    path: '/mentors',
    icon: <Users className="w-4 h-4 text-blue-500" />,
  },
  {
    id: 'p-workshops',
    title: 'Group Masterclasses',
    category: 'Workshop',
    description: 'Interactive peer workshops on system architecture & web dev.',
    path: '/workshops',
    icon: <BookOpen className="w-4 h-4 text-emerald-500" />,
  },
  {
    id: 'p-circles',
    title: 'Mentorship Circles',
    category: 'Circle',
    description: 'Long-term learning cohorts with monthly 1-on-1 code teardowns.',
    path: '/circles',
    icon: <Users className="w-4 h-4 text-purple-500" />,
  },
  {
    id: 'p-challenges',
    title: 'Coding Challenges & Assessments',
    category: 'Page',
    description: 'Test your algorithm and frontend skills to earn verifiable badges.',
    path: '/assessments',
    icon: <Code2 className="w-4 h-4 text-rose-500" />,
  },
  {
    id: 'p-verify',
    title: 'Certificate Verification',
    category: 'Page',
    description: 'Cryptographically verify skill mastery credentials.',
    path: '/verify',
    icon: <ShieldCheck className="w-4 h-4 text-emerald-600" />,
  },
  {
    id: 'ai-match',
    title: 'Multi-Factor Mentor Matcher',
    category: 'Tool',
    description: 'AI algorithm matching budget, availability, and learning goals.',
    path: '/ai/mentor-match',
    icon: <Sparkles className="w-4 h-4 text-amber-500" />,
  },
  {
    id: 'ai-roadmap',
    title: 'Career Roadmap Generator',
    category: 'Tool',
    description: 'Generate adaptive monthly learning milestones for software roles.',
    path: '/ai/career-roadmap',
    icon: <Sparkles className="w-4 h-4 text-indigo-500" />,
  },
  {
    id: 'ai-resume',
    title: 'Resume & Skill Gap Analyzer',
    category: 'Tool',
    description: 'NLP resume evaluation to pinpoint missing competencies.',
    path: '/ai/resume-analyzer',
    icon: <Sparkles className="w-4 h-4 text-blue-500" />,
  },
  {
    id: 'ai-skillbot',
    title: 'SkillBot AI Advisor',
    category: 'Tool',
    description: 'Interactive chatbot to assist with course selection and peer barter.',
    path: '/ai/skillbot',
    icon: <Sparkles className="w-4 h-4 text-amber-600" />,
  },
  {
    id: 'm-rameshwar',
    title: 'Dr. Rameshwar Iyer',
    category: 'Mentor',
    description: 'Principal AI Scientist • PyTorch, Transformer Architecture & NLP.',
    path: '/mentors',
    icon: <User className="w-4 h-4 text-purple-600" />,
  },
  {
    id: 'm-rohan',
    title: 'Rohan Mehta',
    category: 'Mentor',
    description: 'Staff Frontend Architect • React 19, TypeScript, Next.js & INP.',
    path: '/mentors',
    icon: <User className="w-4 h-4 text-blue-600" />,
  },
  {
    id: 's-pytorch',
    title: 'Deep Learning with PyTorch',
    category: 'Skill',
    description: 'From Tensors to Indic Transformers with 1:1 GPU debugging.',
    path: '/explore',
    icon: <BookOpen className="w-4 h-4 text-emerald-600" />,
  },
  {
    id: 's-react19',
    title: 'Production React 19 Architecture',
    category: 'Skill',
    description: 'Server Actions, optimistic updates, and performance tuning.',
    path: '/explore',
    icon: <BookOpen className="w-4 h-4 text-amber-600" />,
  },
  {
    id: 's-sysdesign',
    title: 'High-Scale Distributed Systems',
    category: 'Skill',
    description: 'Microservices, message queues, rate limiters, and caching tiers.',
    path: '/explore',
    icon: <BookOpen className="w-4 h-4 text-indigo-600" />,
  },
];

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const filteredItems = query.trim()
    ? SEARCH_DATABASE.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.description.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase())
      )
    : SEARCH_DATABASE.slice(0, 8);

  const handleSelect = (item: SearchItem) => {
    navigate(item.path);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filteredItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredItems.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="global-search-title"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 text-black dark:text-slate-100 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#1e293b] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="relative flex items-center border-b-2 border-black dark:border-slate-700 px-4 py-3 bg-[#FAF8F5] dark:bg-slate-800">
          <Search className="w-5 h-5 text-slate-700 dark:text-slate-300 mr-3 shrink-0 stroke-[2.5]" />
          <input
            id="global-search-title"
            ref={inputRef}
            type="text"
            placeholder="Search skills, mentors, workshops, AI tools... (Press ESC to close)"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent text-sm sm:text-base font-bold text-black dark:text-white placeholder:text-slate-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded text-slate-500 hover:text-black dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block ml-2 px-2 py-0.5 rounded border border-black dark:border-slate-600 bg-white dark:bg-slate-700 text-[10px] font-mono font-bold uppercase shadow-[1px_1px_0px_0px_#000]">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-slate-500 font-mono text-xs">
              No matching results found for "{query}". Try searching for "React", "AI", "PyTorch", or "Mentors".
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between p-3 rounded-xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-black dark:border-slate-600 bg-[#FFDE59] dark:bg-slate-800 text-black dark:text-white shadow-[2px_2px_0px_0px_#000]'
                      : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg border border-black dark:border-slate-600 bg-white dark:bg-slate-700 flex items-center justify-center shrink-0 shadow-[1px_1px_0px_0px_#000]">
                      {item.icon}
                    </div>
                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-black truncate">{item.title}</span>
                        <span className="px-1.5 py-0.2 rounded border border-black dark:border-slate-600 bg-white dark:bg-slate-700 text-[9px] font-mono font-bold uppercase">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-700 dark:text-slate-300 font-medium truncate">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 stroke-[2.5] ml-2 opacity-60" />
                </div>
              );
            })
          )}
        </div>

        {/* Quick Footer Hints */}
        <div className="border-t-2 border-black dark:border-slate-700 px-4 py-2 bg-[#FAF8F5] dark:bg-slate-800/80 flex items-center justify-between font-mono text-[11px] text-slate-700 dark:text-slate-300">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded border border-black bg-white dark:bg-slate-700 text-[9px]">↓</kbd>{' '}
              <kbd className="px-1.5 py-0.5 rounded border border-black bg-white dark:bg-slate-700 text-[9px]">↑</kbd> to navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded border border-black bg-white dark:bg-slate-700 text-[9px]">↵</kbd> to select
            </span>
          </div>
          <span>SkillSwap Universal Search</span>
        </div>
      </div>
    </div>
  );
};
