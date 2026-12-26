import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Sparkles, Coins, Clock, BookOpen, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { SKILL_CATEGORIES } from '../../types/skill';

interface CreateSkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CreateSkillModal: React.FC<CreateSkillModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('Programming');
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced' | 'expert'>('intermediate');
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [hourlyRateCredits, setHourlyRateCredits] = useState<number>(15);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resetForm = () => {
    setTitle('');
    setCategory('Programming');
    setLevel('intermediate');
    setDurationMinutes(60);
    setDescription('');
    setTags('');
    setHourlyRateCredits(15);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setErrorMsg('Please fill in both the title and syllabus description.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const tagsArray = tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      const skillRes = await api.post('/skills', {
        title: title.trim(),
        category,
        level,
        description: description.trim(),
        tags: tagsArray.length > 0 ? tagsArray : [category],
        hourlyRateCredits: Number(hourlyRateCredits),
        durationMinutes: Number(durationMinutes),
      });



      await queryClient.invalidateQueries({ queryKey: ['my-skills'] });
      await queryClient.invalidateQueries({ queryKey: ['user-sessions'] });
      await queryClient.invalidateQueries({ queryKey: ['skills'] });
      await refreshUser();

      resetForm();
      onClose();
      onSuccess?.();
    } catch (err: unknown) {
      const anyErr = err as { response?: { data?: { message?: string } } };
      setErrorMsg(anyErr.response?.data?.message || 'Failed to publish skill offering. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetForm();
        onClose();
      }}
      title="Offer a Skill / Host a Session"
      description="List your expertise on SkillSwap to conduct 1-on-1 sessions and earn credits."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-1">
        {errorMsg && (
          <div className="flex items-center gap-2 p-3 bg-rose-50 border-2 border-black rounded-xl text-xs font-bold text-rose-700 shadow-[2px_2px_0px_0px_#000]">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Skill Title */}
        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
            Skill Title *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Modern Full-Stack Web Development & System Design"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2.5 bg-white border-2 border-black rounded-xl text-xs font-bold text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
          />
        </div>

        {/* Category & Level */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border-2 border-black rounded-xl text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
            >
              {SKILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
              Target Level *
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-white border-2 border-black rounded-xl text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
          </div>
        </div>

        {/* Duration & Credits */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
              Session Duration *
            </label>
            <div className="relative">
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-white border-2 border-black rounded-xl text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
              >
                <option value={30}>30 Minutes</option>
                <option value={45}>45 Minutes</option>
                <option value={60}>60 Minutes (Standard)</option>
                <option value={90}>90 Minutes</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
              Credit Price (Earned per session) *
            </label>
            <div className="relative">
              <input
                type="number"
                min={5}
                max={100}
                required
                value={hourlyRateCredits}
                onChange={(e) => setHourlyRateCredits(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-white border-2 border-black rounded-xl text-xs font-bold text-black pl-8 focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
              />
              <Coins className="w-4 h-4 text-emerald-600 absolute left-2.5 top-3 stroke-[2.5]" />
            </div>
          </div>
        </div>

        {/* Description & Syllabus */}
        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
            Session Description & Syllabus *
          </label>
          <textarea
            rows={3}
            required
            placeholder="Explain what topics you will teach during the live session, hands-on exercises, or prerequisites..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 bg-white border-2 border-black rounded-xl text-xs font-medium text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000] resize-none"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-black uppercase tracking-wider text-black mb-1">
            Tags (Comma-separated)
          </label>
          <input
            type="text"
            placeholder="React, TypeScript, Tailwind, System Design"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full px-3 py-2 bg-white border-2 border-black rounded-xl text-xs font-bold text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
          />
        </div>



        {/* Modal Actions */}
        <div className="pt-2 border-t-2 border-black flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetForm();
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            leftIcon={<Sparkles className="w-4 h-4 text-black" />}
          >
            {isLoading ? 'Publishing Offering...' : 'Publish Skill to Marketplace'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
