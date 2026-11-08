import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, useInView, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Zap, Shield, Brain, Users, BarChart3, MessageSquare, 
  ArrowRight, Star, CheckCircle, ChevronRight, Clock,
  Activity, Radio, Cpu, ShieldCheck, Sparkles, CheckCircle2,
  Play, Pause, RefreshCw, AlertCircle, Laptop, Server, Award
} from 'lucide-react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import axiosInstance from '../services/axiosInstance';

/* ════════════════════════════════════════════
   ANIMATED BACKGROUND COMPONENTS
════════════════════════════════════════════ */
const FloatingOrb = ({ color, size, top, left, right, bottom, duration, delay, opacity = 0.4 }) => (
  <motion.div
    className="absolute rounded-full blur-3xl pointer-events-none -z-10"
    style={{
      width: size, height: size,
      top, left, right, bottom,
      background: `radial-gradient(circle at center, ${color} 0%, transparent 70%)`,
      opacity,
    }}
    animate={{
      scale: [1, 1.25, 1],
      x: [-20, 25, -20],
      y: [-20, 20, -20],
    }}
    transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
  />
);

const Particle = ({ style, duration, delay }) => (
  <motion.div
    className="absolute rounded-full pointer-events-none -z-10"
    style={style}
    initial={{ y: 0, opacity: 0, scale: 0 }}
    animate={{
      y: [-200, -500],
      opacity: [0, 0.7, 0],
      scale: [0, 1.2, 0.4],
    }}
    transition={{ duration, delay, repeat: Infinity, ease: 'easeOut' }}
  />
);

const ShootingStar = ({ style, duration, delay }) => (
  <motion.div
    className="absolute pointer-events-none rounded-full -z-10"
    style={{ width: 2, height: 2, ...style }}
    initial={{ x: 0, y: 0, opacity: 0, scaleX: 1 }}
    animate={{
      x: [0, 320],
      y: [0, 180],
      opacity: [0, 1, 0],
      scaleX: [1, 60, 1],
    }}
    transition={{ duration, delay, repeat: Infinity, ease: 'easeOut', repeatDelay: 5 }}
  />
);

/* ════════════════════════════════════════════
   FADE-IN HELPER
════════════════════════════════════════════ */
const FadeInSection = ({ children, delay = 0, className = '' }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 35 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/* ════════════════════════════════════════════
   TIMELINE DATA
════════════════════════════════════════════ */
const timelineSteps = [
  {
    id: 1,
    title: 'Instant Issue Capture',
    shortTitle: '1. Report',
    phase: 'Detection & Logging',
    time: '< 15 seconds',
    icon: Radio,
    color: '#06B6D4',
    theme: 'from-cyan-500 to-blue-500',
    borderGlow: 'rgba(6,182,212,0.5)',
    summary: 'One-tap reporting with smart room QR scanning and automatic device hardware telemetry.',
    highlights: ['QR Code Room Scan', 'Auto-Hardware Tagging', 'Screenshot Attachment'],
    mockup: {
      badge: 'Capture Event: Verified',
      title: 'Lab 402 - Workstation #14',
      detail: 'GPU driver crash detected during CUDA Deep Learning lab session. User reported screen artifacts.',
      tag: 'Priority: HIGH',
      metric: 'Telemetry Collected: 100%',
    },
  },
  {
    id: 2,
    title: 'Neural AI Triage & Self-Healing',
    shortTitle: '2. AI Triage',
    phase: 'Gemini NLP Engine',
    time: '< 3 seconds',
    icon: Brain,
    color: '#8B5CF6',
    theme: 'from-purple-500 to-indigo-500',
    borderGlow: 'rgba(139,92,246,0.5)',
    summary: 'Gemini AI automatically parses severity, checks 50,000+ past campus incidents, and attempts instant self-service fixes.',
    highlights: ['NLP Intent Parsing', 'Instant Knowledge Match', '42% Auto-Resolved'],
    mockup: {
      badge: 'Neural Engine Output',
      title: 'Gemini Triage Model v2.4',
      detail: 'Matched historical pattern #HP-291: Nvidia driver kernel bug. Auto-sent quick rollback script to user.',
      tag: 'Category: Hardware / GPU',
      metric: 'Confidence: 99.4%',
    },
  },
  {
    id: 3,
    title: 'Smart Dispatch & Routing',
    shortTitle: '3. Dispatch',
    phase: 'WebSocket Dispatcher',
    time: '< 2 minutes',
    icon: Cpu,
    color: '#EC4899',
    theme: 'from-pink-500 to-rose-500',
    borderGlow: 'rgba(236,72,153,0.5)',
    summary: 'WebSocket queue matches the incident to the closest on-duty certified technician with optimal availability.',
    highlights: ['Skill-Based Assignment', 'Geo-Aware Proximity', 'Instant Push Notification'],
    mockup: {
      badge: 'Technician Dispatched',
      title: 'Engineer: Alex Morgan',
      detail: 'Assigned Senior IT Hardware Specialist. Proximity: Engineering Block B (300m away).',
      tag: 'Status: En Route',
      metric: 'ETA: 3 mins 40 secs',
    },
  },
  {
    id: 4,
    title: 'Live Tracking & Real-Time Collab',
    shortTitle: '4. Live Collab',
    phase: 'Interactive Execution',
    time: 'Real-Time Sync',
    icon: Activity,
    color: '#F59E0B',
    theme: 'from-amber-500 to-orange-500',
    borderGlow: 'rgba(245,158,11,0.5)',
    summary: 'Students and faculty track resolution status live on their personal dashboard with WebSocket chat and arrival beacons.',
    highlights: ['60fps Live Status Bar', 'In-App Direct Chat', 'Zero Page Refresh Needed'],
    mockup: {
      badge: 'Active WebSocket Session',
      title: 'Real-Time Chat & Diagnostics',
      detail: 'Alex: "I am in Lab 402 now, applying the hotfix driver patch directly to Station 14."',
      tag: 'Progress: 85% Completed',
      metric: 'Latency: 24ms WebSocket',
    },
  },
  {
    id: 5,
    title: 'Digital Sign-Off & Knowledge Base Log',
    shortTitle: '5. Resolution',
    phase: 'Verified Closure',
    time: '< 1 minute',
    icon: ShieldCheck,
    color: '#10B981',
    theme: 'from-emerald-500 to-teal-500',
    borderGlow: 'rgba(16,185,129,0.5)',
    summary: 'The issue is closed upon user confirmation. Fix is vectorized into the university knowledge base for continuous learning.',
    highlights: ['One-Click Sign-Off', '5-Star Feedback Loop', 'Continuous Model Retraining'],
    mockup: {
      badge: 'Verified & Logged',
      title: 'Ticket #TK-9402 CLOSED',
      detail: 'Student confirmed resolution. Rating: 5/5 stars. Solution indexed for 40,000+ university campus users.',
      tag: 'State: RESOLVED',
      metric: 'Total Time: 16m 40s',
    },
  },
];

/* ════════════════════════════════════════════
   INTERACTIVE TIMELINE COMPONENT
════════════════════════════════════════════ */
const ResolutionTimeline = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [isPlaying, setIsPlaying] = useState(true);

  // Auto-cycle through steps when isPlaying
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev % timelineSteps.length) + 1);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const currentStep = timelineSteps.find((s) => s.id === activeStep) || timelineSteps[0];
  const StepIcon = currentStep.icon;

  return (
    <section id="timeline" className="py-24 px-4 sm:px-6 relative overflow-hidden">
      {/* Background orbs for timeline */}
      <FloatingOrb color="rgba(139,92,246,0.35)" size="500px" top="10%" left="-10%" duration={12} delay={0} />
      <FloatingOrb color="rgba(6,182,212,0.35)" size="450px" bottom="10%" right="-5%" duration={14} delay={2} />
      <FloatingOrb color="rgba(236,72,153,0.25)" size="380px" top="40%" right="25%" duration={10} delay={1} />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Heading */}
        <FadeInSection className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center space-x-2 px-5 py-2 rounded-full mb-4 border border-cyan-400/30 bg-cyan-500/10 backdrop-blur-md"
          >
            <Sparkles size={15} className="text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span className="text-xs sm:text-sm font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Real-Time Ticket Lifecycle
            </span>
          </motion.div>

          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight mb-4 text-slate-900 dark:text-white">
            Interactive Support{' '}
            <span
              className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent animate-gradient-x"
            >
              Timeline
            </span>
          </h2>

          <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto text-base sm:text-lg">
            Experience how a campus technology issue travels from initial report to verified sign-off in minutes — fully automated by AI and live WebSockets.
          </p>

          {/* Autoplay / Pause Controls */}
          <div className="flex items-center justify-center space-x-3 mt-6">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-bold transition-all backdrop-blur-md"
              style={{
                background: isPlaying ? 'rgba(6,182,212,0.15)' : 'rgba(255,255,255,0.08)',
                border: isPlaying ? '1px solid rgba(6,182,212,0.4)' : '1px solid rgba(255,255,255,0.15)',
                color: isPlaying ? '#22d3ee' : '#94a3b8',
              }}
            >
              {isPlaying ? <Pause size={12} /> : <Play size={12} />}
              <span>{isPlaying ? 'Auto-Advancing Timeline' : 'Timeline Paused'}</span>
            </button>
            <span className="text-xs text-slate-400">Click any step to inspect</span>
          </div>
        </FadeInSection>

        {/* Step Selector Pills */}
        <div className="flex items-center justify-start sm:justify-center overflow-x-auto pb-4 mb-10 gap-2 sm:gap-3 no-scrollbar">
          {timelineSteps.map((step) => {
            const Icon = step.icon;
            const isActive = activeStep === step.id;
            return (
              <motion.button
                key={step.id}
                onClick={() => {
                  setActiveStep(step.id);
                  setIsPlaying(false);
                }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className="relative flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-300"
                style={{
                  background: isActive
                    ? 'rgba(15,23,42,0.85)'
                    : 'rgba(255,255,255,0.04)',
                  border: `1.5px solid ${isActive ? step.color : 'rgba(255,255,255,0.1)'}`,
                  color: isActive ? '#ffffff' : 'rgba(148,163,184,0.8)',
                  boxShadow: isActive ? `0 0 25px ${step.borderGlow}` : 'none',
                }}
              >
                <div
                  className="w-6 h-6 rounded-lg flex items-center justify-center transition-all"
                  style={{
                    background: isActive ? step.color : 'rgba(255,255,255,0.08)',
                    color: isActive ? '#ffffff' : step.color,
                  }}
                >
                  <Icon size={13} />
                </div>
                <span>{step.shortTitle}</span>
                {isActive && (
                  <motion.span
                    layoutId="timelineActivePill"
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full"
                    style={{ background: step.color, boxShadow: `0 0 8px ${step.color}` }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Timeline Main Stage: Interactive Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Step Details & Highlights */}
          <div className="lg:col-span-6 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep.id}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.4 }}
                className="relative rounded-3xl p-8 backdrop-blur-2xl overflow-hidden"
                style={{
                  background: 'rgba(2, 6, 23, 0.78)',
                  border: `1.5px solid ${currentStep.color}`,
                  boxShadow: `0 20px 50px -10px ${currentStep.borderGlow}`,
                }}
              >
                {/* Top Corner Glow */}
                <div
                  className="absolute -top-16 -right-16 w-48 h-48 rounded-full pointer-events-none"
                  style={{
                    background: `radial-gradient(circle, ${currentStep.color} 0%, transparent 70%)`,
                    opacity: 0.25,
                  }}
                />

                {/* Step Metadata Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg"
                      style={{
                        background: `linear-gradient(135deg, ${currentStep.color}, #3b82f6)`,
                        boxShadow: `0 8px 25px ${currentStep.borderGlow}`,
                      }}
                    >
                      <StepIcon size={22} className="text-white" />
                    </div>
                    <div>
                      <span className="text-xs uppercase font-extrabold tracking-wider" style={{ color: currentStep.color }}>
                        {currentStep.phase}
                      </span>
                      <h3 className="text-2xl font-black text-white">
                        {currentStep.title}
                      </h3>
                    </div>
                  </div>

                  <div
                    className="px-3.5 py-1.5 rounded-full text-xs font-black"
                    style={{
                      background: `rgba(255,255,255,0.06)`,
                      border: `1px solid ${currentStep.color}`,
                      color: currentStep.color,
                    }}
                  >
                    ⏱ {currentStep.time}
                  </div>
                </div>

                <p className="text-slate-300 text-base leading-relaxed mb-6">
                  {currentStep.summary}
                </p>

                {/* Highlights List */}
                <div className="space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Key Features in this Phase:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {currentStep.highlights.map((h) => (
                      <div
                        key={h}
                        className="flex items-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold backdrop-blur-sm"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          color: '#e2e8f0',
                        }}
                      >
                        <CheckCircle2 size={13} style={{ color: currentStep.color }} />
                        <span className="truncate">{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Progress bar along the bottom of the card */}
                <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-slate-400">Step {currentStep.id} of 5</span>
                    <span className="text-xs" style={{ color: currentStep.color }}>• Ready for next phase</span>
                  </div>

                  <div className="flex space-x-1.5">
                    {timelineSteps.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setActiveStep(s.id);
                          setIsPlaying(false);
                        }}
                        className="h-2 rounded-full transition-all duration-300"
                        style={{
                          width: activeStep === s.id ? '28px' : '8px',
                          background: activeStep === s.id ? currentStep.color : 'rgba(255,255,255,0.15)',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Column: Dynamic Live Simulation Screen */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep.id}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -30, scale: 0.95 }}
                transition={{ duration: 0.4 }}
                className="relative rounded-3xl p-6 sm:p-8 backdrop-blur-2xl overflow-hidden shadow-2xl"
                style={{
                  background: 'rgba(2, 6, 23, 0.85)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  boxShadow: `0 25px 60px -15px ${currentStep.borderGlow}`,
                }}
              >
                {/* Simulated Screen Top Bar */}
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/10">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 text-xs font-mono text-slate-400">
                      stsu-ticket-telemetry://stage-{currentStep.id}
                    </span>
                  </div>
                  <div
                    className="flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-black"
                    style={{
                      background: `rgba(${parseInt(currentStep.color.slice(1,3),16)}, ${parseInt(currentStep.color.slice(3,5),16)}, ${parseInt(currentStep.color.slice(5,7),16)}, 0.15)`,
                      color: currentStep.color,
                      border: `1px solid ${currentStep.color}`,
                    }}
                  >
                    <span className="w-2 h-2 rounded-full animate-ping" style={{ background: currentStep.color }} />
                    <span>{currentStep.mockup.badge}</span>
                  </div>
                </div>

                {/* Simulation Screen Content */}
                <div className="space-y-4 font-mono text-xs sm:text-sm">
                  {/* Event Title */}
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-slate-400 text-xs mb-1">Target Resource</div>
                    <div className="text-base font-bold text-white">
                      {currentStep.mockup.title}
                    </div>
                  </div>

                  {/* Terminal Log / Diagnostic Detail */}
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/5 font-mono text-slate-300 leading-relaxed">
                    <span className="text-cyan-400">[SYSTEM_STREAM]</span> {currentStep.mockup.detail}
                  </div>

                  {/* Live Status Row */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="text-slate-400 text-xs">Lifecycle State</div>
                      <div className="font-bold text-sm" style={{ color: currentStep.color }}>
                        {currentStep.mockup.tag}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                      <div className="text-slate-400 text-xs">Phase Metric</div>
                      <div className="font-bold text-sm text-emerald-400">
                        {currentStep.mockup.metric}
                      </div>
                    </div>
                  </div>

                  {/* Animated Waveform / Progress Simulation */}
                  <div className="pt-2">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                      <span>Live Pipeline Sync</span>
                      <span className="text-emerald-400 font-bold">ACTIVE (60 FPS)</span>
                    </div>
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${currentStep.color}, #3b82f6, #8b5cf6)`,
                        }}
                        initial={{ width: '10%' }}
                        animate={{ width: `${currentStep.id * 20}%` }}
                        transition={{ duration: 0.6, ease: 'easeInOut' }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ════════════════════════════════════════════
   FEATURES LIST
════════════════════════════════════════════ */
const features = [
  {
    icon: Brain,
    title: 'AI Neural Triage',
    desc: 'Gemini AI automatically parses, categorizes, prioritizes, and routes technical issues instantly with zero queue delay.',
    gradient: 'from-cyan-500 to-blue-600',
    color: '#06B6D4',
    glow: 'rgba(6,182,212,0.4)',
    badge: 'Gemini 2.5',
  },
  {
    icon: Zap,
    title: 'Real-Time WebSockets',
    desc: 'Instant bidirectional push alerts keep students, faculty, and engineers synced at 60fps without manual page refreshes.',
    gradient: 'from-purple-500 to-pink-500',
    color: '#8B5CF6',
    glow: 'rgba(139,92,246,0.4)',
    badge: '< 20ms Sync',
  },
  {
    icon: Shield,
    title: 'Enterprise Security & RBAC',
    desc: 'Direct password authentication with bcrypt hashing, JWT encrypted sessions, and RBAC privilege separation guard sensitive university data.',
    gradient: 'from-emerald-500 to-teal-400',
    color: '#10B981',
    glow: 'rgba(16,185,129,0.4)',
    badge: 'AES-256',
  },
  {
    icon: BarChart3,
    title: 'Deep Fleet Analytics',
    desc: 'Interactive telemetry dashboards give university IT leads insight into hardware failure rates, technician response times, and campus SLAs.',
    gradient: 'from-amber-500 to-orange-500',
    color: '#F59E0B',
    glow: 'rgba(245,158,11,0.4)',
    badge: 'Live Insights',
  },
  {
    icon: MessageSquare,
    title: 'Smart Chat Assistant',
    desc: 'Interactive AI chat assistant diagnoses common issues and suggests self-service resolutions before a ticket is even filed.',
    gradient: 'from-blue-500 to-indigo-600',
    color: '#3B82F6',
    glow: 'rgba(59,130,246,0.4)',
    badge: '24/7 Available',
  },
  {
    icon: Users,
    title: 'Multi-Role Portals',
    desc: 'Dedicated interfaces tailored specifically for Students, Faculty Members, and Campus IT Administrators with distinct workflows.',
    gradient: 'from-pink-500 to-rose-600',
    color: '#EC4899',
    glow: 'rgba(236,72,153,0.4)',
    badge: '3 Portals',
  },
];

/* ════════════════════════════════════════════
   MAIN LANDING COMPONENT
════════════════════════════════════════════ */
const Landing = () => {
  const [stats, setStats] = useState({ users: 1250, resolved: 8400, time: '< 18m' });
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -40]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.28], [1, 0]);

  // Dynamic particle generation
  const particles = Array.from({ length: 15 }, (_, i) => ({
    style: {
      width: `${5 + (i % 4) * 3}px`,
      height: `${5 + (i % 4) * 3}px`,
      left: `${6 + i * 6.2}%`,
      bottom: `${8 + (i % 5) * 4}%`,
      background: [
        'rgba(56,189,248,0.5)',
        'rgba(192,132,252,0.5)',
        'rgba(244,114,182,0.5)',
        'rgba(52,211,153,0.5)',
        'rgba(251,146,60,0.5)',
      ][i % 5],
    },
    duration: 5 + (i % 3) * 1.5,
    delay: i * 0.3,
  }));

  const stars = Array.from({ length: 5 }, (_, i) => ({
    style: {
      top: `${12 + i * 14}%`,
      left: `${8 + i * 18}%`,
      background: ['#38bdf8', '#c084fc', '#f472b6', '#34d399', '#fbbf24'][i],
    },
    duration: 1.3,
    delay: i * 2.8 + 1,
  }));

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axiosInstance.get('/public/stats');
        setStats(response.data);
      } catch (error) {}
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden relative selection:bg-cyan-500/30 selection:text-white">
      {/* ── HEADER ── */}
      <Header />

      {/* ── BACKGROUND ORBS & GLOWS ── */}
      <FloatingOrb color="rgba(59,130,246,0.5)" size="650px" top="-10%" left="-10%" duration={14} delay={0} />
      <FloatingOrb color="rgba(139,92,246,0.45)" size="550px" top="20%" right="-8%" duration={16} delay={2} />
      <FloatingOrb color="rgba(236,72,153,0.35)" size="480px" top="55%" left="-5%" duration={12} delay={1} />
      <FloatingOrb color="rgba(6,182,212,0.4)" size="420px" top="75%" right="10%" duration={15} delay={3} />
      <FloatingOrb color="rgba(16,185,129,0.3)" size="360px" bottom="-5%" left="20%" duration={13} delay={4} />

      {/* Rising particles */}
      {particles.map((p, i) => (
        <Particle key={i} {...p} />
      ))}

      {/* Shooting stars */}
      {stars.map((s, i) => (
        <ShootingStar key={i} {...s} />
      ))}

      {/* Subtle Dot Grid */}
      <div
        className="absolute inset-0 opacity-[0.08] pointer-events-none -z-10"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {/* ── HERO SECTION ── */}
      <section className="relative min-h-[92vh] flex items-center justify-center pt-24 pb-16 px-4 sm:px-6 overflow-hidden">
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative max-w-6xl mx-auto text-center z-10"
        >
          {/* Top Rainbow Pill Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-block mb-6"
          >
            <div
              className="inline-flex items-center space-x-2.5 px-5 py-2 rounded-full backdrop-blur-xl transition-all"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1.5px solid rgba(56, 189, 248, 0.35)',
                boxShadow: '0 0 25px rgba(56, 189, 248, 0.25)',
              }}
            >
              <Sparkles size={16} className="text-cyan-400 animate-spin" style={{ animationDuration: '5s' }} />
              <span className="text-xs sm:text-sm font-bold bg-gradient-to-r from-cyan-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                Next-Gen AI University Technical Support • 2026 Edition
              </span>
              <motion.span
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <ChevronRight size={14} className="text-pink-400" />
              </motion.span>
            </div>
          </motion.div>

          {/* Main Animated Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl sm:text-6xl md:text-7xl xl:text-8xl font-black tracking-tight mb-6 leading-[1.08]"
          >
            <span className="text-white">Smart Technical</span>
            <br />
            <motion.span
              animate={{
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                backgroundImage: 'linear-gradient(135deg, #38bdf8, #818cf8, #c084fc, #f472b6, #fb923c, #34d399, #38bdf8)',
                backgroundSize: '300% 300%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Support System
            </motion.span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-base sm:text-lg md:text-xl text-slate-300 mb-10 max-w-3xl mx-auto leading-relaxed"
          >
            A high-speed, AI-powered platform connecting students and faculty directly with university IT teams. Track tickets, diagnose lab issues, and achieve resolutions in minutes.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/register"
                className="relative overflow-hidden inline-flex items-center space-x-2.5 px-8 py-4 rounded-2xl text-white font-black text-base sm:text-lg shadow-2xl group"
                style={{
                  background: 'linear-gradient(135deg, #06b6d4, #2563eb, #7c3aed, #db2777)',
                  boxShadow: '0 10px 35px -5px rgba(6, 182, 212, 0.5), 0 0 30px rgba(124, 58, 237, 0.4)',
                }}
              >
                {/* Moving gradient */}
                <motion.div
                  className="absolute inset-0"
                  animate={{
                    background: [
                      'linear-gradient(135deg, rgba(6,182,212,0.9), rgba(37,99,235,0.9), rgba(124,58,237,0.9))',
                      'linear-gradient(135deg, rgba(37,99,235,0.9), rgba(124,58,237,0.9), rgba(219,39,119,0.9))',
                      'linear-gradient(135deg, rgba(124,58,237,0.9), rgba(219,39,119,0.9), rgba(6,182,212,0.9))',
                    ],
                  }}
                  transition={{ duration: 4, repeat: Infinity }}
                />
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
                <span className="relative z-10 flex items-center space-x-2">
                  <Sparkles size={18} className="text-yellow-300" />
                  <span>Get Started Free</span>
                  <ArrowRight size={20} />
                </span>
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/login"
                className="inline-flex items-center space-x-2 px-8 py-4 rounded-2xl font-bold text-base sm:text-lg text-white transition-all duration-300 backdrop-blur-xl group"
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1.5px solid rgba(139, 92, 246, 0.4)',
                  boxShadow: '0 4px 20px rgba(139, 92, 246, 0.2)',
                }}
              >
                <span>Sign In to Portal</span>
                <ChevronRight size={18} className="text-purple-400 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Social Proof Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm text-slate-300"
          >
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={13} className="text-amber-400 fill-amber-400" />
              ))}
              <span className="font-bold text-white ml-1">4.9/5 Student Rating</span>
            </div>
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span>FERPA & SOC 2 Ready</span>
            </div>
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              <Zap size={14} className="text-cyan-400" />
              <span>Campus WebSocket Live</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* ── STATS STRIP ── */}
      <FadeInSection>
        <div className="py-12 border-y border-white/10 bg-slate-900/60 backdrop-blur-2xl relative overflow-hidden">
          {/* Shimmer line */}
          <div className="absolute top-0 left-0 w-full h-[2px] header-rainbow-border" />
          <div className="absolute bottom-0 left-0 w-full h-[2px] footer-rainbow-top" />

          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8 text-center items-center">
            {[
              { value: `${stats.users}+`, label: 'Active Students & Faculty', color: 'from-cyan-400 to-blue-500' },
              { value: `${stats.resolved}+`, label: 'Tickets Resolved', color: 'from-purple-400 to-pink-500' },
              { value: stats.time, label: 'Average Resolution Time', color: 'from-emerald-400 to-teal-400' },
              { value: '99.8%', label: 'Campus SLA Compliance', color: 'from-amber-400 to-orange-500' },
            ].map((s) => (
              <div key={s.label} className="group">
                <div
                  className={`text-4xl sm:text-5xl font-black bg-gradient-to-r ${s.color} bg-clip-text text-transparent mb-2 group-hover:scale-110 transition-transform duration-300`}
                >
                  {s.value}
                </div>
                <p className="text-slate-400 text-xs sm:text-sm font-semibold">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </FadeInSection>

      {/* ── INTERACTIVE TIMELINE FEATURE ── */}
      <ResolutionTimeline />

      {/* ── FEATURES GRID ── */}
      <section id="features" className="py-24 px-4 sm:px-6 relative">
        <div className="max-w-7xl mx-auto">
          <FadeInSection className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 font-bold text-xs uppercase tracking-wider mb-4">
              Comprehensive Platform
            </span>
            <h2 className="text-4xl sm:text-5xl font-black text-white mb-4 tracking-tight">
              Built for the Modern University
            </h2>
            <p className="text-slate-300 max-w-2xl mx-auto text-base sm:text-lg">
              Engineered from the ground up to eliminate support friction, accelerate ticket resolution, and empower IT administrators.
            </p>
          </FadeInSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <FadeInSection key={f.title} delay={i * 0.08}>
                  <motion.div
                    whileHover={{ y: -8, scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="relative group h-full p-8 rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl transition-all duration-300 overflow-hidden"
                    style={{
                      boxShadow: `0 10px 30px -10px rgba(0,0,0,0.5)`,
                    }}
                  >
                    {/* Glow on hover */}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl pointer-events-none"
                      style={{ boxShadow: `inset 0 0 35px ${f.glow}` }}
                    />

                    {/* Corner Accent */}
                    <div
                      className={`absolute top-0 right-0 w-28 h-28 rounded-bl-full bg-gradient-to-bl ${f.gradient} opacity-10 group-hover:opacity-25 transition-opacity duration-300`}
                    />

                    {/* Icon + Badge */}
                    <div className="flex items-center justify-between mb-6">
                      <div
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}
                        style={{ boxShadow: `0 8px 25px ${f.glow}` }}
                      >
                        <Icon size={24} className="text-white" />
                      </div>

                      <span
                        className="px-3 py-1 rounded-full text-xs font-bold"
                        style={{
                          background: 'rgba(255,255,255,0.06)',
                          border: `1px solid ${f.color}`,
                          color: f.color,
                        }}
                      >
                        {f.badge}
                      </span>
                    </div>

                    <h3 className="font-black text-xl text-white mb-2">{f.title}</h3>
                    <p className="text-slate-300 text-sm leading-relaxed">{f.desc}</p>
                  </motion.div>
                </FadeInSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── MULTI-ROLE PORTALS PREVIEW ── */}
      <section id="about" className="py-24 px-4 sm:px-6 relative bg-slate-900/40 border-y border-white/10">
        <div className="max-w-6xl mx-auto">
          <FadeInSection className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 font-bold text-xs uppercase tracking-wider mb-4">
              Role-Specific Workflows
            </span>
            <h2 className="text-4xl sm:text-5xl font-black text-white mb-4 tracking-tight">
              Tailored Portals for Everyone
            </h2>
            <p className="text-slate-300 max-w-2xl mx-auto text-base sm:text-lg">
              Whether you are submitting an urgent lab distress signal, managing departmental equipment, or monitoring campus-wide SLAs.
            </p>
          </FadeInSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                role: 'Student Portal',
                icon: Laptop,
                gradient: 'from-cyan-500 to-blue-500',
                color: '#06B6D4',
                perks: ['One-Click Ticket Submissions', 'Real-Time Resolution Tracking', '24/7 AI Troubleshooting Chat'],
              },
              {
                role: 'Faculty Portal',
                icon: Users,
                gradient: 'from-purple-500 to-pink-500',
                color: '#8B5CF6',
                perks: ['Priority Classroom Support', 'Laboratory Hardware Requests', 'Department Equipment Audits'],
              },
              {
                role: 'Admin Dashboard',
                icon: Server,
                gradient: 'from-amber-500 to-orange-500',
                color: '#F59E0B',
                perks: ['Dynamic Engineer Dispatch Grid', 'Live Campus Telemetry & SLAs', 'Automated Knowledge Vectoring'],
              },
            ].map((p, i) => {
              const Icon = p.icon;
              return (
                <FadeInSection key={p.role} delay={i * 0.12}>
                  <div
                    className="h-full p-8 rounded-3xl bg-slate-900/80 border border-white/10 backdrop-blur-xl relative overflow-hidden group hover:border-cyan-400/50 transition-all duration-300"
                    style={{
                      boxShadow: '0 10px 30px -10px rgba(0,0,0,0.6)',
                    }}
                  >
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${p.gradient} flex items-center justify-center mb-6 shadow-lg`}
                    >
                      <Icon size={24} className="text-white" />
                    </div>

                    <h3 className="text-2xl font-black text-white mb-4">{p.role}</h3>

                    <ul className="space-y-3">
                      {p.perks.map((item) => (
                        <li key={item} className="flex items-center space-x-2 text-sm text-slate-300">
                          <CheckCircle2 size={15} style={{ color: p.color }} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </FadeInSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── HIGH IMPACT CTA BANNER ── */}
      <FadeInSection>
        <section className="py-20 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto">
            <motion.div
              whileHover={{ scale: 1.01 }}
              className="relative overflow-hidden rounded-[36px] p-8 sm:p-14 text-center border border-white/20 shadow-2xl"
              style={{
                background: 'linear-gradient(135deg, #0f172a, #1e1b4b, #2563eb, #7c3aed, #be185d)',
                boxShadow: '0 25px 60px -15px rgba(37,99,235,0.5)',
              }}
            >
              {/* Animated Shimmer beam */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent"
                animate={{ x: ['-120%', '220%'] }}
                transition={{ duration: 5, repeat: Infinity, repeatDelay: 2 }}
              />

              <div className="relative z-10">
                <span className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white font-bold text-xs uppercase tracking-wider mb-6">
                  <Award size={14} className="text-yellow-300" />
                  <span>Ready for Campus Deployment</span>
                </span>

                <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white mb-4 tracking-tight">
                  Transform Your Campus Tech Today
                </h2>

                <p className="text-slate-200 text-base sm:text-lg mb-8 max-w-xl mx-auto">
                  Join hundreds of students, faculty, and engineers already resolving campus technical challenges at the speed of light.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }}>
                    <Link
                      to="/register"
                      className="inline-flex items-center space-x-2 px-8 py-4 rounded-2xl bg-white text-slate-950 font-black text-lg shadow-2xl hover:bg-slate-100 transition-colors"
                    >
                      <Sparkles size={18} className="text-purple-600" />
                      <span>Start Free Account</span>
                      <ArrowRight size={20} />
                    </Link>
                  </motion.div>

                  <Link
                    to="/login"
                    className="text-white/90 font-bold hover:text-white transition-colors underline underline-offset-4 text-base"
                  >
                    Already have an account? Sign In →
                  </Link>
                </div>

                {/* Features Checkmarks */}
                <div className="flex flex-wrap justify-center gap-6 mt-10">
                  {['No credit card required', 'Direct Password Login', 'Live in 2 minutes'].map((t) => (
                    <div key={t} className="flex items-center space-x-2 text-white/90 text-xs sm:text-sm font-semibold">
                      <CheckCircle size={15} className="text-emerald-400" />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </FadeInSection>

      {/* ── FOOTER ── */}
      <Footer />
    </div>
  );
};

export default Landing;
