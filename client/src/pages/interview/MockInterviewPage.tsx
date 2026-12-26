import React, { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Mic,
  MicOff,
  Bot,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  RotateCcw,
  BrainCircuit,
  MessageSquare,
  ArrowRight,
  Sliders,
  Send,
  Server,
  Layout,
  Layers,
  Award,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { InterviewQuestion, InterviewEvaluationResult } from '../../types/interview';

const TRACKS = [
  { id: 'backend', label: 'Backend & Distributed Systems', icon: Server, color: '#FFDE59' },
  { id: 'frontend', label: 'Frontend & Web Architecture', icon: Layout, color: '#60A5FA' },
  { id: 'system_design', label: 'Large-Scale System Design', icon: Layers, color: '#A78BFA' },
  { id: 'datascience', label: 'Data Science, ML & LLMs', icon: BrainCircuit, color: '#34D399' },
  { id: 'behavioral', label: 'Behavioral & Leadership (STAR)', icon: Award, color: '#F87171' },
];

const SENIORITY_LEVELS = [
  { id: 'junior', label: 'Junior (0-2 YOE)' },
  { id: 'mid', label: 'Mid-Level (3-5 YOE)' },
  { id: 'senior', label: 'Senior (5-8 YOE)' },
  { id: 'staff', label: 'Staff / Principal (8+ YOE)' },
];

export const MockInterviewPage: React.FC = () => {
  const { user } = useAuth();

  const [selectedTrack, setSelectedTrack] = useState<string>('backend');
  const [selectedSeniority, setSelectedSeniority] = useState<string>('senior');
  const [isInterviewStarted, setIsInterviewStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [evaluation, setEvaluation] = useState<InterviewEvaluationResult | null>(null);

  // Timer for active question
  useEffect(() => {
    let timer: any;
    if (isInterviewStarted && !evaluation) {
      timer = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isInterviewStarted, evaluation]);

  // Fetch / Generate Questions
  const generateQuestionsMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/interview/questions', {
        track: selectedTrack,
        seniority: selectedSeniority,
      });
      return res.data?.data?.questions || [];
    },
    onSuccess: (data) => {
      setQuestions(data);
      setCurrentQuestionIndex(0);
      setCandidateAnswer('');
      setEvaluation(null);
      setElapsedSeconds(0);
      setIsInterviewStarted(true);
    },
  });

  // Evaluate Answer Mutation
  const evaluateMutation = useMutation({
    mutationFn: async () => {
      const currentQ = questions[currentQuestionIndex];
      const res = await api.post('/interview/evaluate', {
        track: selectedTrack,
        seniority: selectedSeniority,
        question: currentQ.question,
        answer: candidateAnswer,
      });
      return res.data?.data as InterviewEvaluationResult;
    },
    onSuccess: (data) => {
      setEvaluation(data);
    },
  });

  const handleStartInterview = () => {
    generateQuestionsMutation.mutate();
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setCandidateAnswer('');
      setEvaluation(null);
      setElapsedSeconds(0);
    }
  };

  const currentQ = questions[currentQuestionIndex];

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Toggle simulated speech-to-text dictation
  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      setIsRecording(true);
      if (!candidateAnswer) {
        setCandidateAnswer(
          'In our production microservices architecture, we prioritize decoupled bounded contexts and use idempotency keys on all state-mutating endpoints to prevent duplicate processing.'
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-slate-950 text-black dark:text-slate-100 py-8 px-4 sm:px-6 lg:px-8 font-sans transition-colors">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Hero Banner - True Neo-Brutalist Theme */}
        <div className="border-[3.5px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 rounded-2xl p-8 sm:p-10 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#1e293b]">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md bg-[#FFDE59] border-2 border-black text-black text-xs font-mono font-black uppercase shadow-[2px_2px_0px_0px_#000]">
              <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>AI TECHNICAL MOCK INTERVIEW STUDIO</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-black dark:text-white">
              Master Your Next High-Stakes Tech Interview
            </h1>
            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
              Experience dynamic, context-aware interview rounds tailored to your target seniority.
              Receive instant rubric scoring on Technical Depth, Communication, and Edge-Case awareness with exemplar model answers.
            </p>
          </div>
        </div>

        {/* Configuration Box */}
        {!isInterviewStarted ? (
          <div className="border-[3.5px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 rounded-2xl p-7 sm:p-8 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#1e293b] space-y-6">
            <div className="border-b-2 border-black dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FFDE59] border-2 border-black flex items-center justify-center shadow-[1px_1px_0px_0px_#000]">
                  <Sliders className="w-4 h-4 text-black stroke-[2.5]" />
                </div>
                <h2 className="text-lg font-black uppercase tracking-tight text-black dark:text-white">
                  Select Interview Track & Seniority Target
                </h2>
              </div>
              <p className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400 mt-1">
                Customize question difficulty, architecture scope, and evaluation rubric
              </p>
            </div>

            <div className="space-y-6">
              {/* Discipline Tracks */}
              <div>
                <label className="text-xs font-mono font-black uppercase tracking-wider text-black dark:text-slate-200 block mb-3">
                  1. Discipline Track
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {TRACKS.map((t) => {
                    const Icon = t.icon;
                    const isSelected = selectedTrack === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTrack(t.id)}
                        className={`p-4 rounded-xl border-2 border-black text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                          isSelected
                            ? 'bg-[#FFDE59] text-black shadow-[4px_4px_0px_0px_#000] translate-x-[-1px] translate-y-[-1px]'
                            : 'bg-[#FAF8F5] dark:bg-slate-800 text-black dark:text-slate-200 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-[#FFDE59]/40 hover:translate-x-[-1px] hover:translate-y-[-1px]'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-lg border-2 border-black bg-white dark:bg-slate-700 flex items-center justify-center shrink-0 shadow-[1px_1px_0px_0px_#000]">
                          <Icon className="w-5 h-5 text-black dark:text-white stroke-[2.5]" />
                        </div>
                        <div>
                          <p className="text-xs font-black uppercase tracking-tight">
                            {t.label}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Seniority Levels */}
              <div>
                <label className="text-xs font-mono font-black uppercase tracking-wider text-black dark:text-slate-200 block mb-3">
                  2. Target Seniority Level
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {SENIORITY_LEVELS.map((s) => {
                    const isSelected = selectedSeniority === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelectedSeniority(s.id)}
                        className={`p-3.5 rounded-xl border-2 border-black text-center transition-all cursor-pointer text-xs uppercase font-black tracking-wide ${
                          isSelected
                            ? 'bg-[#2563EB] text-white shadow-[3px_3px_0px_0px_#000] translate-x-[-1px] translate-y-[-1px]'
                            : 'bg-white dark:bg-slate-800 text-black dark:text-slate-200 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Start Action */}
              <div className="pt-4 flex justify-end border-t-2 border-black/10 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleStartInterview}
                  disabled={generateQuestionsMutation.isPending}
                  className="px-8 py-3.5 bg-[#FFDE59] text-black border-2 border-black font-black text-xs sm:text-sm uppercase tracking-wider rounded-xl shadow-[4px_4px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <span>
                    {generateQuestionsMutation.isPending
                      ? 'Generating Questions...'
                      : 'Launch Mock Interview Round'}
                  </span>
                  <ArrowRight className="w-4 h-4 stroke-[3]" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Active Interview Simulation Studio */
          <div className="space-y-6">
            {/* Top Stepper Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border-2 border-black dark:border-slate-700 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#1e293b]">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-[#FFDE59] border border-black font-mono font-black text-xs uppercase text-black shadow-[1px_1px_0px_0px_#000]">
                  {TRACKS.find((t) => t.id === selectedTrack)?.label}
                </span>
                <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 uppercase">
                  • {selectedSeniority} Round
                </span>
              </div>

              {/* Step indicator */}
              <div className="flex items-center gap-1.5">
                {questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className={`h-3 rounded-full border border-black transition-all ${
                      idx === currentQuestionIndex
                        ? 'w-8 bg-[#FFDE59]'
                        : idx < currentQuestionIndex
                        ? 'w-3 bg-[#10B981]'
                        : 'w-3 bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                ))}
                <span className="ml-2 font-mono text-xs font-black text-black dark:text-slate-200 uppercase">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-[#FAF8F5] dark:bg-slate-800 rounded-xl border-2 border-black dark:border-slate-700 text-xs font-mono font-black text-black dark:text-white shadow-[2px_2px_0px_0px_#000]">
                  <Clock className="w-3.5 h-3.5 text-black dark:text-amber-400" />
                  <span>{formatTimer(elapsedSeconds)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsInterviewStarted(false)}
                  className="px-3 py-1.5 rounded-xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-black uppercase text-black dark:text-slate-200 shadow-[2px_2px_0px_0px_#000] hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Current Question Display Card */}
            {currentQ && (
              <div className="border-[3.5px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#1e293b] space-y-4">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-[#FFDE59] border border-black text-black font-mono font-black text-[11px] uppercase shadow-[1px_1px_0px_0px_#000] flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5" />
                    <span>AI Interviewer Prompt • {currentQ.stage}</span>
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-black dark:text-white leading-snug">
                  {currentQ.question}
                </h3>

                <div className="p-3.5 rounded-xl border-2 border-black dark:border-slate-700 bg-amber-50 dark:bg-amber-950/30 text-xs font-bold text-amber-950 dark:text-amber-200 flex items-start gap-2 shadow-[2px_2px_0px_0px_#000]">
                  <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>Focus Hint: {currentQ.hint}</span>
                </div>

                {/* Candidate Answer Box */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-xs font-black uppercase tracking-wider text-black dark:text-slate-200">
                      Your Response
                    </label>
                    <button
                      type="button"
                      onClick={toggleRecording}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] cursor-pointer transition-all ${
                        isRecording
                          ? 'bg-[#FF5722] text-white animate-pulse'
                          : 'bg-white dark:bg-slate-800 text-black dark:text-white hover:bg-slate-100'
                      }`}
                    >
                      {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      <span>{isRecording ? 'Listening...' : 'Simulate Voice'}</span>
                    </button>
                  </div>

                  <textarea
                    rows={6}
                    value={candidateAnswer}
                    onChange={(e) => setCandidateAnswer(e.target.value)}
                    placeholder="Type or dictate your technical architecture response here. Include trade-offs, scalability considerations, edge cases, and concrete technology choices..."
                    className="w-full rounded-xl border-2 border-black dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-800 p-4 font-mono text-xs sm:text-sm font-bold text-black dark:text-white placeholder:text-slate-500 shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#1e293b] focus:outline-none focus:ring-2 focus:ring-[#FFDE59]"
                  />

                  <div className="flex items-center justify-between pt-2">
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400 font-bold">
                      {candidateAnswer.split(/\s+/).filter(Boolean).length} words
                    </span>

                    <button
                      type="button"
                      onClick={() => evaluateMutation.mutate()}
                      disabled={!candidateAnswer.trim() || evaluateMutation.isPending}
                      className="px-6 py-2.5 rounded-xl border-2 border-black bg-[#FFDE59] text-black font-black uppercase text-xs tracking-wider shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {evaluateMutation.isPending ? (
                        <span>Evaluating Architecture...</span>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>Submit & Score Answer</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* AI Rubric Evaluation Card */}
            {evaluation && (
              <div className="border-[3.5px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#1e293b] space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-black dark:border-slate-800 pb-4">
                  <div>
                    <span className="px-2.5 py-0.5 rounded bg-[#10B981] border border-black font-mono font-black text-black text-[11px] uppercase shadow-[1px_1px_0px_0px_#000]">
                      Rubric Assessment Complete
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-black dark:text-white mt-1">
                      {evaluation.seniorityVerdict || (evaluation.overallScore >= 80 ? 'Exceeds Senior Standard' : evaluation.overallScore >= 60 ? 'Meets Track Expectations' : 'Needs Additional Depth')}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="px-4 py-2 rounded-xl border-2 border-black bg-[#FFDE59] text-black font-mono font-black text-lg shadow-[3px_3px_0px_0px_#000]">
                      Score: {evaluation.overallScore}/100
                    </div>

                    {currentQuestionIndex < questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="px-4 py-2 rounded-xl border-2 border-black bg-[#10B981] text-black font-black uppercase text-xs shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Next Question</span>
                        <ChevronRight className="w-4 h-4 stroke-[3]" />
                      </button>
                    ) : (
                      <span className="px-3 py-1.5 rounded-xl border-2 border-black bg-black text-white font-mono font-black text-xs uppercase shadow-[2px_2px_0px_0px_#000]">
                        Round Complete
                      </span>
                    )}
                  </div>
                </div>

                {/* 4-Dimensional Metric Bars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl border-2 border-black dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-800 shadow-[2px_2px_0px_0px_#000] space-y-2">
                    <div className="flex justify-between text-xs font-black uppercase">
                      <span>Technical Depth</span>
                      <span className="font-mono">{evaluation.breakdown.technicalDepth}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full border border-black bg-white dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full bg-[#2563EB]"
                        style={{ width: `${evaluation.breakdown.technicalDepth}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border-2 border-black dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-800 shadow-[2px_2px_0px_0px_#000] space-y-2">
                    <div className="flex justify-between text-xs font-black uppercase">
                      <span>Clarity & Structure</span>
                      <span className="font-mono">{evaluation.breakdown.clarityStructure}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full border border-black bg-white dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full bg-[#10B981]"
                        style={{ width: `${evaluation.breakdown.clarityStructure}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border-2 border-black dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-800 shadow-[2px_2px_0px_0px_#000] space-y-2">
                    <div className="flex justify-between text-xs font-black uppercase">
                      <span>Edge Cases</span>
                      <span className="font-mono">{evaluation.breakdown.edgeCases}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full border border-black bg-white dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full bg-[#FFDE59]"
                        style={{ width: `${evaluation.breakdown.edgeCases}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border-2 border-black dark:border-slate-700 bg-[#FAF8F5] dark:bg-slate-800 shadow-[2px_2px_0px_0px_#000] space-y-2">
                    <div className="flex justify-between text-xs font-black uppercase">
                      <span>Delivery</span>
                      <span className="font-mono">{evaluation.breakdown.confidenceDelivery}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full border border-black bg-white dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full bg-[#A78BFA]"
                        style={{ width: `${evaluation.breakdown.confidenceDelivery}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Strengths & Growth Areas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl border-2 border-black bg-emerald-50 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-100 shadow-[4px_4px_0px_0px_#000] space-y-2">
                    <h4 className="text-xs font-mono font-black uppercase tracking-wider flex items-center gap-1.5 text-emerald-900 dark:text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Strong Signals Demonstrated</span>
                    </h4>
                    <ul className="space-y-1 text-xs font-bold">
                      {evaluation.strengths.map((s, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span>•</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-5 rounded-2xl border-2 border-black bg-amber-50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-100 shadow-[4px_4px_0px_0px_#000] space-y-2">
                    <h4 className="text-xs font-mono font-black uppercase tracking-wider flex items-center gap-1.5 text-amber-900 dark:text-amber-300">
                      <TrendingUp className="w-4 h-4 text-amber-600" />
                      <span>Recommended Growth Points</span>
                    </h4>
                    <ul className="space-y-1 text-xs font-bold">
                      {evaluation.improvements.map((imp, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span>•</span>
                          <span>{imp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Exemplar Staff Engineer Response */}
                <div className="p-6 rounded-2xl border-2 border-black bg-[#FAF8F5] dark:bg-slate-800 shadow-[4px_4px_0px_0px_#000] space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-black text-white font-mono font-black text-[10px] uppercase">
                      Exemplar Staff Response
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 leading-relaxed">
                    "{evaluation.modelAnswer}"
                  </p>
                </div>

                {/* Dynamic Follow-Up Challenge */}
                <div className="p-4 rounded-xl border-2 border-black bg-[#FFDE59]/30 dark:bg-slate-800 flex items-start gap-3 shadow-[2px_2px_0px_0px_#000]">
                  <MessageSquare className="w-5 h-5 text-black dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-mono font-black uppercase text-black dark:text-white">
                      Follow-Up Architecture Probe
                    </h5>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-300 mt-1">
                      "{evaluation.followUpQuestion}"
                    </p>
                  </div>
                </div>

                {/* Human Mentor CTA */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t-2 border-black/10 dark:border-slate-800">
                  <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                    Want real human feedback from verified senior mentors?
                  </span>
                  <Link
                    to="/explore"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-black bg-[#FFDE59] text-black font-black text-xs uppercase shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px]"
                  >
                    <span>Book 1:1 Mentor Review</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

