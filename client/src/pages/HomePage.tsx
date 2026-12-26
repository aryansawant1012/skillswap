import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Star,
  Zap,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  // Sample marketplace skills for preview
  const previewSkills = [
    {
      id: '1',
      title: 'Deep Learning with PyTorch: From Tensors to Indic Transformers',
      mentor: 'Dr. Rameshwar Iyer',
      mentorRole: 'AI Research Director (Bengaluru)',
      hourlyCredits: 15,
      level: 'Advanced',
      rating: 4.96,
      category: 'AI / ML',
      tagColor: 'bg-[#2563EB] text-white',
    },
    {
      id: '2',
      title: 'Mastering React 19, Server Components & High-Scale E-Commerce Frontend',
      mentor: 'Rohan Mehta',
      mentorRole: 'Lead Frontend Architect (Flipkart Alumni)',
      hourlyCredits: 15,
      level: 'Advanced',
      rating: 4.92,
      category: 'Frontend',
      tagColor: 'bg-[#FFDE59] text-black',
    },
    {
      id: '3',
      title: 'Kubernetes & Docker for Scalable FinTech Payment Gateways',
      mentor: 'Priya Sharma',
      mentorRole: 'Senior Cloud DevOps (Razorpay)',
      hourlyCredits: 15,
      level: 'Intermediate',
      rating: 4.9,
      category: 'Cloud / DevOps',
      tagColor: 'bg-[#FF5722] text-white',
    },
  ];

  return (
    <div className="bg-[#FAF8F5] text-black min-h-screen">
      {/* 1. TOP MAIN HERO */}
      <section className="pt-10 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Big Headlines & CTAs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Blue Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-[#2563EB] text-white border-2 border-black rounded-full text-xs font-mono font-bold shadow-[2px_2px_0px_0px_#000]">
              <span className="inline-block w-2 h-2 rounded-full bg-[#FFDE59] animate-pulse" />
              <span>((•)) LIVE · INDIA'S FIRST AI PEER SKILL EXCHANGE</span>
            </div>

            {/* Giant Brutalist Heading */}
            <h1 className="font-black text-5xl sm:text-6xl md:text-7xl tracking-tighter uppercase leading-[0.95] text-black">
              YOUR SKILL <br />
              IS ALREADY <br />
              <span className="inline-block mt-2 px-4 py-1 bg-[#FFDE59] border-[3.5px] border-black shadow-[6px_6px_0px_0px_#000] rounded-xl">
                MATCHED
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-800 font-medium max-w-xl leading-relaxed">
              SkillSwap matches the exact skills you want to learn with verified Indian tech peer mentors.
              Exchange knowledge 1-on-1 with escrow-protected credits. No ₹2,50,000 bootcamps required.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/register')}
                className="px-6 py-3.5 bg-[#FFDE59] text-black border-[2.5px] border-black font-black text-sm uppercase tracking-wider rounded-xl shadow-[4px_4px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center gap-2"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>

              <button
                onClick={() => navigate('/explore')}
                className="px-6 py-3.5 bg-white text-black border-[2.5px] border-black font-mono font-bold text-sm tracking-wide rounded-xl shadow-[4px_4px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center gap-2"
              >
                <Compass className="w-4 h-4 stroke-[2.5]" />
                <span>Explore Marketplace</span>
              </button>
            </div>

            {/* Metadata Footer */}
            <p className="font-mono text-xs uppercase tracking-widest text-slate-600 font-semibold pt-2">
              PROUDLY CRAFTED IN INDIA 🇮🇳 · UPI ENABLED · 50 WELCOME CREDITS
            </p>
          </div>

          {/* Right Column: Speed / Comparison Card */}
          <div className="lg:col-span-5">
            <div className="relative border-[3.5px] border-black bg-white rounded-2xl p-6 sm:p-7 shadow-[8px_8px_0px_0px_#000]">
              {/* Tilted Orange Badge */}
              <div className="absolute -top-4 -right-3 px-3.5 py-1 bg-[#FF5722] text-white border-2 border-black font-black text-xs uppercase tracking-wider rounded-lg shadow-[3px_3px_0px_0px_#000] rotate-2 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 fill-white stroke-white" />
                <span>ZERO CASH · INSTANT MATCH</span>
              </div>

              {/* Card Header: Clear, Cohesive & Logical */}
              <div className="pb-5 border-b-2 border-black space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-black" />
                    Time to Live 1-on-1 Session
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-500 text-[11px] font-mono font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
                    Live Activity
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-black text-3xl tracking-tight text-black flex items-center gap-1.5">
                    <span>⚡ ~11 Seconds</span>
                  </h3>
                  <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-300">
                    Over <strong>1,284</strong> exchanges
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-medium">
                  Compare how fast and affordable you can get real 1-on-1 mentor guidance:
                </p>
              </div>

              {/* 3 Intuitive Comparison Cards */}
              <div className="space-y-3.5 pt-5">
                {/* Comparison 1: Bootcamps */}
                <div className="border-2 border-slate-300 bg-slate-50/80 rounded-xl p-3.5 space-y-2 transition-all hover:border-slate-400">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                      <span className="font-black text-xs tracking-tight text-slate-800 uppercase font-mono">
                        Expensive Bootcamps
                      </span>
                    </div>
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 border border-red-300 text-[10px] font-mono font-bold rounded">
                      ₹1,50,000+ Debt
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono text-slate-600">
                      <span>Wait time to 1-on-1:</span>
                      <span className="font-bold text-red-600">6+ Months (Batch wait)</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                      <div className="w-full h-full bg-slate-700 rounded-full" />
                    </div>
                    <p className="text-[10px] text-slate-500">
                      ⚠️ Crowded batches (50+ students), rigid schedules & high financial risk.
                    </p>
                  </div>
                </div>

                {/* Comparison 2: Video Courses */}
                <div className="border-2 border-slate-300 bg-slate-50/80 rounded-xl p-3.5 space-y-2 transition-all hover:border-slate-400">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                      <span className="font-black text-xs tracking-tight text-slate-800 uppercase font-mono">
                        Recorded Video Courses
                      </span>
                    </div>
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-mono font-bold rounded">
                      ₹5,000 - ₹20,000
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono text-slate-600">
                      <span>Wait time to 1-on-1:</span>
                      <span className="font-bold text-amber-600">No Live Help (Static)</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                      <div className="w-3/4 h-full bg-[#2563EB] rounded-full" />
                    </div>
                    <p className="text-[10px] text-slate-500">
                      ⚠️ Passive video watching with &lt;10% completion rate & no code feedback.
                    </p>
                  </div>
                </div>

                {/* Comparison 3: SkillSwap 1-on-1 (Hero / Winner Card) */}
                <div className="border-[2.5px] border-black bg-[#FFDE59] rounded-xl p-4 shadow-[4px_4px_0px_0px_#000] relative space-y-2.5">
                  <div className="absolute -top-2.5 right-3 px-2 py-0.5 bg-black text-white text-[10px] font-mono font-black uppercase rounded-full tracking-wider shadow-[1px_1px_0px_0px_#333]">
                    ★ Best Value
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 stroke-[3]" />
                      <span className="font-black text-xs sm:text-sm tracking-tight text-black uppercase font-mono">
                        SkillSwap 1-on-1 Exchange
                      </span>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-600 text-white border border-black text-[11px] font-mono font-black rounded shadow-[1px_1px_0px_0px_#000]">
                      ₹0 Cash (Barter)
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono font-black text-black">
                      <span>Wait time to 1-on-1:</span>
                      <span className="px-2 py-0.5 bg-white border border-black rounded text-black font-black text-[11px] shadow-[1px_1px_0px_0px_#000]">
                        ⚡ ~11s AI Match
                      </span>
                    </div>
                    <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-black p-[1px]">
                      <div className="w-full h-full bg-emerald-500 rounded-full animate-pulse" />
                    </div>
                    <p className="text-xs text-black font-bold pt-0.5 flex items-center gap-1">
                      <span>✓</span> Instant match, direct screen-share & verified peer feedback.
                    </p>
                  </div>
                </div>
              </div>

              {/* Card Footer Footnote */}
              <div className="mt-5 pt-3.5 border-t-2 border-black flex items-center justify-between font-mono text-[10px] sm:text-[11px] font-black text-slate-800 uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  100% Escrow
                </span>
                <span>·</span>
                <span>50+ Tech Domains</span>
                <span>·</span>
                <span>0% Platform Fees</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. NEO-BRUTALIST TICKER TAPE / MARQUEE */}
      <div className="w-full bg-[#FFDE59] border-y-2 border-black py-3 overflow-hidden">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-6 font-mono font-black text-xs md:text-sm uppercase tracking-widest text-black">
          <span>PROUDLY CRAFTED IN INDIA 🇮🇳</span>
          <span>■</span>
          <span>UPI INTEGRATED</span>
          <span>■</span>
          <span>PEER-TO-PEER LEARNING</span>
          <span>■</span>
          <span>ZERO MONEY REQUIRED</span>
          <span>■</span>
          <span>ESCROW PROTECTED CREDITS</span>
          <span>■</span>
          <span>1-ON-1 WEBRTC CLASSROOMS</span>
          <span>■</span>
          <span>BENGALURU · MUMBAI · PUNE · HYDERABAD · DELHI NCR</span>
          <span>■</span>
          <span>AI-POWERED MATCHING</span>
          <span>■</span>
          <span>VERIFIED TECH MENTORS</span>
          <span>■</span>
          <span>PROUDLY CRAFTED IN INDIA 🇮🇳</span>
          <span>■</span>
          <span>UPI INTEGRATED</span>
        </div>
      </div>

      {/* 3. SECTION TWO: "How peer matching connects" */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Diagram Box */}
          <div className="lg:col-span-7 border-[3px] border-black bg-white rounded-2xl p-7 shadow-[8px_8px_0px_0px_#000]">
            <div className="flex items-center justify-between pb-6 border-b-2 border-black">
              <h3 className="font-black text-2xl tracking-tight text-black">
                How Peer Skill Exchange Works
              </h3>
              <div className="px-3 py-1 bg-[#10B981] text-black font-mono font-black text-xs uppercase border-2 border-black rounded-lg shadow-[2px_2px_0px_0px_#000]">
                AI MATCH ENGINE
              </div>
            </div>

            {/* Dynamic Peer Match Visualization */}
            <div className="py-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-7 gap-3 items-center">
                {/* Peer 1: Learner */}
                <div className="md:col-span-3 border-2 border-black bg-[#FAF8F5] p-4 rounded-xl shadow-[3px_3px_0px_0px_#000] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs uppercase">Aryan Sawant</span>
                    <span className="px-2 py-0.5 bg-[#FFDE59] text-black border border-black rounded text-[10px] font-mono font-bold">Mumbai Univ</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="text-slate-600 font-medium">Wants to learn:</p>
                    <span className="inline-block px-2 py-0.5 bg-[#2563EB] text-white border border-black rounded font-mono font-bold text-[11px]">
                      PyTorch & Indic LLMs
                    </span>
                  </div>
                  <div className="pt-1 text-[11px] font-mono text-slate-700">
                    Offers: <span className="font-bold text-black">React & Git Workflows</span>
                  </div>
                </div>

                {/* Center Match Node */}
                <div className="md:col-span-1 flex flex-col items-center justify-center text-center py-2">
                  <div className="w-10 h-10 rounded-full border-2 border-black bg-[#FFDE59] flex items-center justify-center font-black text-xs shadow-[2px_2px_0px_0px_#000] animate-bounce">
                    ⇄
                  </div>
                  <span className="font-mono text-[9px] font-black uppercase text-slate-700 mt-1">
                    99.4% Match
                  </span>
                </div>

                {/* Peer 2: Mentor */}
                <div className="md:col-span-3 border-2 border-black bg-[#FAF8F5] p-4 rounded-xl shadow-[3px_3px_0px_0px_#000] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xs uppercase">Dr. Rameshwar Iyer</span>
                    <span className="px-2 py-0.5 bg-[#10B981] text-black border border-black rounded text-[10px] font-mono font-bold">Bengaluru AI</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="text-slate-600 font-medium">Teaches:</p>
                    <span className="inline-block px-2 py-0.5 bg-[#FF5722] text-white border border-black rounded font-mono font-bold text-[11px]">
                      PyTorch & Indic Transformers
                    </span>
                  </div>
                  <div className="pt-1 text-[11px] font-mono text-slate-700">
                    Wants: <span className="font-bold text-black">Cloud Deployments</span>
                  </div>
                </div>
              </div>

              {/* Match Flow Steps */}
              <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                <div className="p-2 border border-black rounded-lg bg-white text-[11px] font-mono font-bold shadow-[2px_2px_0px_0px_#000]">
                  1. Multi-Factor Match
                </div>
                <div className="p-2 border border-black rounded-lg bg-[#FFDE59] text-[11px] font-mono font-bold shadow-[2px_2px_0px_0px_#000]">
                  2. 1-on-1 WebRTC Call
                </div>
                <div className="p-2 border border-black rounded-lg bg-white text-[11px] font-mono font-bold shadow-[2px_2px_0px_0px_#000]">
                  3. Escrow Credit Transfer
                </div>
              </div>
            </div>

            <p className="font-mono text-xs font-semibold text-slate-600 pt-4 border-t-2 border-black">
              SkillSwap analyzes your learning goals, computes multi-factor proficiency alignment, and matches you with the ideal peer mentor in seconds across India.
            </p>
          </div>

          {/* Right Stat Cards */}
          <div className="lg:col-span-5 space-y-5">
            <div className="border-[3px] border-black bg-white rounded-2xl p-6 shadow-[6px_6px_0px_0px_#000]">
              <p className="font-black text-4xl text-black">1,284 <span className="text-xl font-bold text-slate-700">skills</span></p>
              <p className="font-mono text-xs uppercase font-bold text-slate-600 mt-1">
                Verified skill modules in marketplace
              </p>
            </div>

            <div className="border-[3px] border-black bg-[#FF5722] text-white rounded-2xl p-6 shadow-[6px_6px_0px_0px_#000]">
              <p className="font-black text-4xl text-white">11 <span className="text-xl font-bold">sec</span></p>
              <p className="font-mono text-xs uppercase font-bold text-white/90 mt-1">
                Average peer matching computation time
              </p>
            </div>

            <div className="border-[3px] border-black bg-white rounded-2xl p-6 shadow-[6px_6px_0px_0px_#000]">
              <p className="font-black text-4xl text-black">98.4%</p>
              <p className="font-mono text-xs uppercase font-bold text-slate-600 mt-1">
                Session completion & satisfaction rating
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SECTION THREE: "Nobody misses the overpriced bootcamps" */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="border-[3px] border-black bg-white rounded-2xl p-8 sm:p-10 shadow-[8px_8px_0px_0px_#000]">
          {/* Blue Pill Tag */}
          <div className="inline-block px-3 py-1 bg-[#2563EB] text-white border-2 border-black rounded-full font-mono text-xs font-bold shadow-[2px_2px_0px_0px_#000] mb-4">
            COMMUNITY PRAISE
          </div>

          <h2 className="font-black text-3xl sm:text-4xl text-black tracking-tight mb-8">
            Why Engineers Choose Peer Skill Exchange Over Overpriced Bootcamps
          </h2>

          {/* 3 Review Sticky Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Yellow Sticky Note */}
            <div className="border-2 border-black bg-[#FFDE59] text-black p-6 rounded-xl shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
              <p className="font-bold text-sm leading-relaxed mb-6">
                &ldquo;We stopped paying thousands for inactive video subscriptions. I traded Next.js for PyTorch with a staff engineer in Bengaluru in just two sessions. Truly game-changing.&rdquo;
              </p>
              <div className="font-mono text-xs font-bold border-t-2 border-black pt-3">
                <p>Priya Raman</p>
                <p className="text-slate-700 text-[10px] font-semibold uppercase">Staff AI Engineer · Bengaluru</p>
              </div>
            </div>

            {/* Card 2: Electric Blue Card */}
            <div className="border-2 border-black bg-[#2563EB] text-white p-6 rounded-xl shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
              <p className="font-bold text-sm leading-relaxed mb-6">
                &ldquo;Eleven seconds to match with an experienced architect from Zomato alumni. We pair-coded in the built-in collaborative classroom with WebRTC.&rdquo;
              </p>
              <div className="font-mono text-xs font-bold border-t-2 border-white/50 pt-3">
                <p>Vikram Malhotra</p>
                <p className="text-white/80 text-[10px] font-semibold uppercase">Lead Distributed Systems · Delhi NCR</p>
              </div>
            </div>

            {/* Card 3: White Card */}
            <div className="border-2 border-black bg-white text-black p-6 rounded-xl shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between hover:translate-y-[-2px] transition-transform">
              <p className="font-bold text-sm leading-relaxed mb-6">
                &ldquo;Earned 75 credits teaching Docker on Saturday, spent them learning advanced React 19 on Sunday. Zero real rupees spent.&rdquo;
              </p>
              <div className="font-mono text-xs font-bold border-t-2 border-black pt-3">
                <p>Neha Kulkarni</p>
                <p className="text-slate-600 text-[10px] font-semibold uppercase">Full-Stack Engineer · Pune</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. POPULAR SKILL EXCHANGE MODULES */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="font-black text-3xl text-black tracking-tight">
              Featured Skill Modules
            </h2>
            <p className="font-mono text-xs uppercase font-bold text-slate-600 mt-1">
              Ready for instant 1-on-1 collaborative exchange
            </p>
          </div>
          <Link
            to="/explore"
            className="px-4 py-2 bg-white border-2 border-black font-bold text-xs uppercase tracking-wider rounded-lg shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
          >
            Browse all 50+ skills →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {previewSkills.map((skill) => (
            <div
              key={skill.id}
              className="border-[3px] border-black bg-white rounded-2xl p-6 shadow-[6px_6px_0px_0px_#000] flex flex-col justify-between hover:translate-y-[-2px] transition-transform"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2.5 py-1 border-2 border-black rounded-md text-[11px] font-mono font-black uppercase ${skill.tagColor}`}>
                    {skill.category}
                  </span>
                  <span className="font-mono font-bold text-xs flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-[#FFDE59] text-black" />
                    {skill.rating}
                  </span>
                </div>

                <h3 className="font-black text-lg text-black leading-snug mb-2">
                  {skill.title}
                </h3>

                <p className="text-xs text-slate-700 font-semibold mb-4">
                  By {skill.mentor} · <span className="text-slate-500">{skill.mentorRole}</span>
                </p>
              </div>

              <div className="pt-4 border-t-2 border-black flex items-center justify-between">
                <div className="font-mono font-black text-sm">
                  {skill.hourlyCredits} <span className="text-xs font-bold text-slate-600">Credits/hr</span>
                </div>

                <button
                  onClick={() => navigate(`/explore`)}
                  className="px-3.5 py-1.5 bg-[#FFDE59] border-2 border-black font-black text-xs uppercase rounded-lg shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                >
                  Book Session
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. BOTTOM CALL TO ACTION BANNER */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-24">
        <div className="border-[3.5px] border-black bg-[#FFDE59] rounded-2xl p-10 sm:p-12 shadow-[8px_8px_0px_0px_#000] text-center space-y-6">
          <h2 className="font-black text-4xl sm:text-5xl text-black tracking-tight uppercase">
            Start Exchanging Skills Today. No Tuition Required.
          </h2>
          <p className="font-medium text-slate-900 max-w-2xl mx-auto text-base sm:text-lg">
            Join thousands of engineers and builders exchanging hands-on expertise in live 1-on-1 sessions.
            Receive 50 complimentary credits immediately upon signing up.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-4 bg-black text-white border-2 border-black font-black text-sm uppercase tracking-wider rounded-xl shadow-[4px_4px_0px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all flex items-center gap-2"
            >
              <span>Claim 50 Welcome Credits</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
