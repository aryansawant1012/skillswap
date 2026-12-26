import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Code2,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Sparkles,
  Award,
  Terminal,
  Clock,
  Zap,
  ArrowRight,
  Filter,
  Check
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/common/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { AssessmentItem, AssessmentSubmissionResult } from '../../types/assessment';

export const AssessmentsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeAssessment, setActiveAssessment] = useState<AssessmentItem | null>(null);
  const [codeContent, setCodeContent] = useState<string>('');
  const [testResult, setTestResult] = useState<AssessmentSubmissionResult | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);

  // 1. Fetch Assessments Catalog
  const { data: assessments = [], isLoading } = useQuery<AssessmentItem[]>({
    queryKey: ['assessments', selectedDifficulty, selectedCategory],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedDifficulty !== 'all') params.append('difficulty', selectedDifficulty);
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      const res = await api.get(`/assessments?${params.toString()}`);
      return res.data?.data || [];
    },
  });

  // Select an assessment to practice
  const handleSelectAssessment = (a: AssessmentItem) => {
    setActiveAssessment(a);
    setCodeContent(a.starterCode);
    setTestResult(null);
    setShowCelebration(false);
  };

  // Submit & Run Code Mutation
  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!activeAssessment) return;
      const res = await api.post(`/assessments/${activeAssessment._id}/submit`, {
        code: codeContent,
      });
      return res.data?.data as AssessmentSubmissionResult;
    },
    onSuccess: (data) => {
      if (data) {
        setTestResult(data);
        if (data.isPassed) {
          setShowCelebration(true);
          queryClient.invalidateQueries({ queryKey: ['assessments'] });
          refreshUser();
        }
      }
    },
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Banner */}
        <div className="border-[3.5px] border-black bg-white rounded-2xl p-8 sm:p-10 shadow-[8px_8px_0px_0px_#000]">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFDE59] border-2 border-black text-black text-xs font-mono font-bold shadow-[2px_2px_0px_0px_#000]">
              <Code2 className="w-3.5 h-3.5" /> INTERACTIVE BENCHMARKS
            </div>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-black">
              Prove Your Skills with Verified Coding Challenges
            </h1>
            <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
              Tackle real-world algorithmic problems, debounce utilities, asynchronous promise pools, and data aggregations.
              Execute against live automated test assertions to unlock verified credentials on your profile.
            </p>
          </div>
        </div>

        {/* Workspace Mode: Split Coding Sandbox vs Catalog Mode */}
        {activeAssessment ? (
          <div className="space-y-4">
            {/* Top Back / Action Bar */}
            <div className="flex items-center justify-between bg-white p-4 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveAssessment(null)}
                  className="px-3 py-1.5 border-2 border-black bg-[#FAF8F5] hover:bg-[#FFDE59] text-xs font-black uppercase rounded-lg shadow-[2px_2px_0px_0px_#000] transition-all"
                >
                  ← Back to Challenges
                </button>
                <div>
                  <h3 className="font-black text-black text-sm uppercase">{activeAssessment.title}</h3>
                  <div className="flex items-center gap-2 text-[11px] font-mono font-bold text-slate-600">
                    <span className="capitalize">{activeAssessment.difficulty}</span> •{' '}
                    <span>{activeAssessment.category}</span> •{' '}
                    <span className="text-black font-black">+{activeAssessment.xpReward} XP</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCodeContent(activeAssessment.starterCode)}
                  className="px-3 py-1.5 border-2 border-black bg-white hover:bg-slate-100 text-xs font-mono font-bold rounded-lg shadow-[2px_2px_0px_0px_#000] flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset Code
                </button>
                <button
                  type="button"
                  onClick={() => submitMutation.mutate()}
                  disabled={submitMutation.isPending}
                  className="px-4 py-1.5 bg-[#FFDE59] border-2 border-black font-black text-xs uppercase rounded-lg shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_#000] flex items-center gap-1.5 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {submitMutation.isPending ? 'Running Test Suite...' : 'Run Automated Tests'}
                </button>
              </div>
            </div>

            {/* Split Screen Editor & Problem Specs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Problem Spec & Test Cases */}
              <div className="lg:col-span-5 space-y-4">
                <div className="border-2 border-black rounded-2xl p-6 bg-white shadow-[4px_4px_0px_0px_#000] space-y-4">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-black bg-[#FFDE59] px-2 py-0.5 rounded border border-black shadow-[1px_1px_0px_0px_#000]">
                      Description
                    </span>
                    <p className="text-xs text-slate-800 leading-relaxed mt-2 font-medium">{activeAssessment.description}</p>
                  </div>

                  <div className="pt-3 border-t-2 border-black">
                    <span className="text-[10px] font-black uppercase tracking-wider text-black">Instructions</span>
                    <p className="text-xs text-black leading-relaxed mt-1.5 font-mono font-bold bg-[#FAF8F5] p-3 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                      {activeAssessment.instructions}
                    </p>
                  </div>

                  <div className="pt-3 border-t-2 border-black">
                    <span className="text-[10px] font-black uppercase tracking-wider text-black block mb-2">
                      Test Suite Assertions ({activeAssessment.testCases.length})
                    </span>
                    <div className="space-y-2">
                      {activeAssessment.testCases.map((tc, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-[#FAF8F5] border-2 border-black text-xs font-mono space-y-1 shadow-[2px_2px_0px_0px_#000]"
                        >
                          <p className="font-black text-black text-[11px]">{tc.name}</p>
                          <p className="text-[10px] text-slate-700 font-bold">Expected: {tc.expectedDisplay}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: In-Browser Code Sandbox & Results Console */}
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-2xl border-2 border-black bg-zinc-950 overflow-hidden shadow-[4px_4px_0px_0px_#000] flex flex-col">
                  {/* Editor Top Bar */}
                  <div className="h-10 bg-black border-b-2 border-black px-4 flex items-center justify-between text-xs font-mono text-white">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-black" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FFDE59] border border-black" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-black" />
                      <span className="ml-2 font-black text-white">solution.js</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">JavaScript Sandbox Runtime</span>
                  </div>

                  {/* Code Editor */}
                  <textarea
                    value={codeContent}
                    onChange={(e) => setCodeContent(e.target.value)}
                    spellCheck={false}
                    rows={15}
                    className="w-full bg-zinc-950 text-emerald-300 font-mono text-xs sm:text-sm p-4 focus:outline-none resize-none leading-relaxed border-none"
                  />

                  {/* Test Runner Console Output */}
                  <div className="border-t-2 border-black bg-black p-4 font-mono text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-zinc-800 mb-2">
                      <div className="flex items-center gap-2 text-white font-black">
                        <Terminal className="w-3.5 h-3.5 text-[#FFDE59] stroke-[2.5]" /> Automated Test Runner Output
                      </div>
                      {testResult && (
                        <span
                          className={`text-[11px] font-black px-2.5 py-0.5 rounded-md border-2 border-black ${
                            testResult.isPassed
                              ? 'bg-emerald-400 text-black'
                              : 'bg-rose-400 text-black'
                          }`}
                        >
                          {testResult.passedTests}/{testResult.totalTests} Tests Passed ({testResult.scorePercent}%)
                        </span>
                      )}
                    </div>

                    {!testResult ? (
                      <p className="text-slate-400 text-xs">Click "Run Automated Tests" to evaluate your solution.</p>
                    ) : (
                      <div className="space-y-2">
                        {testResult.testResults.map((tr, idx) => (
                          <div
                            key={idx}
                            className={`p-2.5 rounded-xl border-2 border-black flex items-start gap-2.5 text-xs ${
                              tr.passed
                                ? 'bg-emerald-950/60 text-emerald-300'
                                : 'bg-rose-950/60 text-rose-300'
                            }`}
                          >
                            {tr.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1">
                              <p className="font-black">{tr.name}</p>
                              {tr.error ? (
                                <p className="text-[11px] text-rose-300 mt-0.5 font-bold">{tr.error}</p>
                              ) : (
                                <p className="text-[10px] text-slate-300 mt-0.5">Expected: {tr.expected}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Catalog View */
          <div className="space-y-6">
            {/* Filters */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000]">
              {/* Difficulty filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-black uppercase tracking-wider mr-1">Difficulty:</span>
                {['all', 'beginner', 'intermediate', 'advanced'].map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase border-2 border-black transition-all ${
                      selectedDifficulty === diff
                        ? 'bg-[#FFDE59] text-black shadow-[2px_2px_0px_0px_#000]'
                        : 'bg-white text-black hover:bg-slate-100'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>

              {/* Category filter */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-black uppercase tracking-wider mr-1">Track:</span>
                {['all', 'Programming', 'Web Development', 'Data Science'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase border-2 border-black transition-all ${
                      selectedCategory === cat
                        ? 'bg-[#2563EB] text-white shadow-[2px_2px_0px_0px_#000]'
                        : 'bg-white text-black hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Challenges Grid */}
            {isLoading ? (
              <div className="py-12 text-center text-xs font-mono text-black font-bold">Loading Assessments...</div>
            ) : assessments.length === 0 ? (
              <div className="py-16 text-center bg-white rounded-2xl border-[3px] border-black shadow-[6px_6px_0px_0px_#000] space-y-3">
                <Code2 className="w-10 h-10 text-black mx-auto" />
                <h3 className="text-sm font-black uppercase text-black">No Assessments Found</h3>
                <p className="text-xs text-slate-700 font-medium">Try changing the difficulty or category filter.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                {assessments.map((item) => (
                  <div
                    key={item._id}
                    className="border-[3px] border-black rounded-2xl overflow-hidden hover:translate-y-[-2px] transition-all flex flex-col justify-between p-6 bg-white shadow-[6px_6px_0px_0px_#000]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-md border border-black text-[10px] font-mono font-black uppercase shadow-[1px_1px_0px_0px_#000] ${
                              item.difficulty === 'beginner'
                                ? 'bg-[#10B981] text-black'
                                : item.difficulty === 'intermediate'
                                ? 'bg-[#FFDE59] text-black'
                                : 'bg-[#FF5722] text-white'
                            }`}
                          >
                            {item.difficulty}
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-700">{item.category}</span>
                        </div>

                        {item.userStatus?.isPassed && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono font-black text-black bg-[#10B981] px-2.5 py-0.5 rounded-md border border-black shadow-[1px_1px_0px_0px_#000]">
                            <Check className="w-3 h-3" /> Solved
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-black text-black leading-snug uppercase">{item.title}</h3>
                      <p className="text-xs text-slate-700 font-medium line-clamp-2">{item.description}</p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-black bg-[#FAF8F5] text-black"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-5 mt-4 border-t-2 border-black flex items-center justify-between">
                      <div className="flex items-center gap-3 text-xs font-mono font-bold text-slate-700">
                        <span className="flex items-center gap-1 text-black font-black">
                          <Zap className="w-3.5 h-3.5 fill-[#FFDE59]" /> +{item.xpReward} XP
                        </span>
                        <span>• {item.testCases.length} Tests</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectAssessment(item)}
                        className={`px-4 py-2 border-2 border-black text-xs font-black uppercase rounded-lg shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all ${
                          item.userStatus?.isPassed
                            ? 'bg-white text-black hover:bg-slate-50'
                            : 'bg-[#FFDE59] text-black'
                        }`}
                      >
                        {item.userStatus?.isPassed ? 'Practice Again' : 'Solve Challenge →'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Celebratory Completion Modal */}
      {showCelebration && testResult && (
        <Modal
          isOpen={true}
          onClose={() => setShowCelebration(false)}
          title="🎉 Challenge Conquered & Verified!"
        >
          <div className="p-4 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">100% Test Assertions Passed</h3>
              <p className="text-xs text-slate-500 mt-1">
                You have officially earned the <strong className="text-slate-900">"{testResult.badgeTitle}"</strong> endorsement!
              </p>
            </div>

            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs font-bold flex items-center justify-center gap-2">
              <Zap className="w-4 h-4 text-amber-600" /> +{testResult.xpAwarded} XP Added to Your Profile
            </div>

            <div className="pt-2">
              <Button
                variant="primary"
                onClick={() => {
                  setShowCelebration(false);
                  setActiveAssessment(null);
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-500 font-bold text-xs py-2"
              >
                Return to Challenges Catalog
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
