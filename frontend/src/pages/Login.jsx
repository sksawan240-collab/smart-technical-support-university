import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, LogIn, Eye, EyeOff, ArrowLeft, Sparkles, Shield, Zap, ShieldCheck } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import toast, { Toaster } from 'react-hot-toast';

/* ════════════════════════════════════════════
   HIGH-PERFORMANCE GPU-ACCELERATED BACKGROUND
════════════════════════════════════════════ */
export const PageBackground = ({ variant = 'blue' }) => {
  const isPurple = variant === 'purple';

  return (
    <div className="absolute inset-0 overflow-hidden -z-10 pointer-events-none select-none">
      {/* Deep Obsidian Base */}
      <div
        className="absolute inset-0"
        style={{
          background: isPurple
            ? 'radial-gradient(ellipse at 50% 0%, #17072b 0%, #080314 50%, #020617 100%)'
            : 'radial-gradient(ellipse at 50% 0%, #0d1e4a 0%, #070e24 50%, #020617 100%)',
        }}
      />

      {/* GPU Hardware-Accelerated Glow 1 */}
      <div
        className="absolute -top-[10%] -left-[10%] w-[500px] h-[500px] rounded-full blur-[90px] opacity-40 transition-transform duration-700"
        style={{
          background: isPurple ? '#9333ea' : '#2563eb',
          willChange: 'transform',
          transform: 'translateZ(0)',
        }}
      />

      {/* GPU Hardware-Accelerated Glow 2 */}
      <div
        className="absolute top-[35%] -right-[10%] w-[450px] h-[450px] rounded-full blur-[90px] opacity-35 transition-transform duration-700"
        style={{
          background: isPurple ? '#db2777' : '#06b6d4',
          willChange: 'transform',
          transform: 'translateZ(0)',
        }}
      />

      {/* GPU Hardware-Accelerated Glow 3 */}
      <div
        className="absolute -bottom-[10%] left-[25%] w-[400px] h-[400px] rounded-full blur-[80px] opacity-25"
        style={{
          background: isPurple ? '#4f46e5' : '#10b981',
          willChange: 'transform',
          transform: 'translateZ(0)',
        }}
      />

      {/* Lightweight Static Dot Grid */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
    </div>
  );
};

/* ════════════════════════════════════════════
   OPTIMIZED SNAPPY GLASS INPUT
════════════════════════════════════════════ */
const GlassInput = ({ icon: Icon, type, placeholder, value, onChange, name, accentColor = 'blue', showToggle, showValue, onToggle }) => {
  const accentBorders = {
    blue: 'focus-within:border-cyan-400 focus-within:shadow-[0_0_18px_rgba(6,182,212,0.35)]',
    purple: 'focus-within:border-purple-400 focus-within:shadow-[0_0_18px_rgba(168,85,247,0.35)]',
    pink: 'focus-within:border-pink-400 focus-within:shadow-[0_0_18px_rgba(244,114,182,0.35)]',
    cyan: 'focus-within:border-cyan-400 focus-within:shadow-[0_0_18px_rgba(34,211,238,0.35)]',
  };

  const borderClass = accentBorders[accentColor] || accentBorders.blue;

  return (
    <div className={`relative rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl transition-all duration-200 ${borderClass}`}>
      {/* Icon */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
        <Icon size={16} />
      </div>

      <input
        name={name}
        type={showToggle ? (showValue ? 'text' : 'password') : type}
        value={value}
        onChange={onChange}
        required
        placeholder={placeholder}
        className="w-full rounded-2xl py-3.5 pl-11 pr-12 text-sm text-white placeholder-slate-400 bg-transparent outline-none"
      />

      {showToggle && (
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors p-1"
        >
          {showValue ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      )}
    </div>
  );
};

/* ════════════════════════════════════════════
   LOGIN PAGE COMPONENT
════════════════════════════════════════════ */
const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ 
    email: location.state?.registeredEmail || '', 
    password: '' 
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [userRole, setUserRole] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axiosInstance.post('/auth/login', formData);
      const { access_token, role } = response.data;
      localStorage.setItem('token', access_token);
      localStorage.setItem('role', role);
      setUserRole(role);
      setSuccess(true);
      toast.success('Access Granted! 🔓', {
        style: {
          background: 'linear-gradient(135deg,#10B981,#06B6D4,#3B82F6)',
          color: '#fff', borderRadius: '14px', fontWeight: 700,
          boxShadow: '0 8px 32px rgba(6,182,212,0.4)',
        },
      });
      setTimeout(() => {
        if (role === 'ADMIN') navigate('/admin/dashboard');
        else if (role === 'FACULTY') navigate('/faculty/dashboard');
        else navigate('/student/dashboard');
      }, 1600);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Invalid email or password', {
        style: { background: 'linear-gradient(135deg,#ef4444,#f97316)', color: '#fff', borderRadius: '14px' },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <Toaster position="top-center" />

      {/* High performance background */}
      <PageBackground variant="blue" />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative w-full max-w-md z-10"
      >
        {/* Soft static gradient halo behind card */}
        <div
          className="absolute -inset-1 rounded-[32px] opacity-60 blur-xl pointer-events-none"
          style={{ background: 'linear-gradient(135deg, rgba(56,189,248,0.5), rgba(168,85,247,0.5), rgba(244,114,182,0.4))' }}
        />

        {/* Card Body */}
        <div
          className="relative rounded-3xl overflow-hidden backdrop-blur-2xl shadow-2xl"
          style={{
            background: 'rgba(2, 6, 23, 0.82)',
            border: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          {/* Rainbow Top Accent Line */}
          <div className="h-[3px] w-full header-rainbow-border" />

          <div className="p-7 sm:p-9">
            {/* Back to Home */}
            <Link
              to="/"
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-400 transition-colors mb-6 group"
            >
              <ArrowLeft
                size={14}
                className="group-hover:-translate-x-1 transition-transform duration-200"
              />
              <span>Back to home</span>
            </Link>

            {/* Emblem & Title */}
            <div className="text-center mb-7">
              <div className="w-14 h-14 mx-auto mb-3.5 rounded-2xl p-[2px] bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 shadow-lg shadow-cyan-500/20">
                <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 font-black text-xl">ST</span>
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black mb-1 bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                Welcome Back
              </h1>
              <p className="text-xs sm:text-sm text-slate-400">
                Sign in to your STSU account ✨
              </p>
            </div>

            {/* Access Granted Overlay */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 z-30 flex flex-col items-center justify-center p-8 rounded-3xl bg-slate-950/95 backdrop-blur-2xl text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.25, 1] }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="w-18 h-18 p-[2px] rounded-3xl bg-gradient-to-tr from-cyan-400 via-emerald-400 to-blue-500 shadow-2xl shadow-cyan-500/40 mb-4 flex items-center justify-center"
                  >
                    <div className="w-16 h-16 rounded-[22px] bg-slate-950 flex items-center justify-center">
                      <ShieldCheck className="text-cyan-400" size={36} />
                    </div>
                  </motion.div>

                  <h3 className="text-2xl sm:text-3xl font-black text-white mb-1.5 flex items-center justify-center gap-2">
                    <span>Access Granted</span>
                    <span className="text-2xl">🔓</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-xs mb-5">
                    Credentials verified • Loading your {userRole || 'portal'} dashboard...
                  </p>

                  <div className="w-52 h-2 rounded-full bg-white/10 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-emerald-400"
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 1.5, ease: 'easeInOut' }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <GlassInput
                icon={Mail}
                type="email"
                name="email"
                placeholder="University email"
                accentColor="blue"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />

              <GlassInput
                icon={Lock}
                type="password"
                name="password"
                placeholder="Password"
                accentColor="purple"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                showToggle
                showValue={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
              />

              <div className="flex justify-end">
                <span className="text-xs font-semibold text-purple-400 hover:text-purple-300 cursor-pointer">
                  Forgot password?
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl text-slate-950 font-black text-sm tracking-wide shadow-lg transition-transform active:scale-[0.98] hover:scale-[1.01] flex items-center justify-center space-x-2 mt-2 disabled:opacity-70"
                style={{
                  background: 'linear-gradient(135deg, #38bdf8, #818cf8, #c084fc)',
                  boxShadow: '0 8px 25px rgba(56, 189, 248, 0.35)',
                }}
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Signing in...</span>
                  </div>
                ) : (
                  <>
                    <LogIn size={16} />
                    <span>Sign In to STSU</span>
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center space-x-3 my-5">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs font-medium text-slate-400">new here?</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Register link */}
            <p className="text-center text-xs sm:text-sm text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-cyan-400 hover:text-cyan-300 hover:underline">
                Create one free →
              </Link>
            </p>

            {/* Trust row */}
            <div className="flex items-center justify-center space-x-2 mt-6">
              {[
                { icon: Shield, text: 'Direct Login', color: '#34d399' },
                { icon: Zap, text: 'Instant', color: '#fbbf24' },
                { icon: Sparkles, text: 'AI Powered', color: '#c084fc' },
              ].map(({ icon: I, text, color }) => (
                <div
                  key={text}
                  className="flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/5 border border-white/10"
                  style={{ color }}
                >
                  <I size={11} />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
