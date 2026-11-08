import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mail, Lock, Phone, BookOpen, Building, Eye, EyeOff,
  ArrowLeft, GraduationCap, Briefcase, CheckCircle, Shield, Zap, Sparkles, Award
} from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import { useNavigate, Link } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { PageBackground } from './Login';

/* ════════════════════════════════════════════
   HIGH-PERFORMANCE GLASS INPUT (PURE CSS ACCENTS)
════════════════════════════════════════════ */
const GlassRegisterInput = ({
  icon: Icon,
  type = 'text',
  placeholder,
  value,
  onChange,
  name,
  required = true,
  accent = 'cyan',
  showToggle = false,
  showValue = false,
  onToggle = null,
}) => {
  const accentClasses = {
    cyan:    'focus-within:border-cyan-400 focus-within:shadow-[0_0_16px_rgba(6,182,212,0.35)]',
    emerald: 'focus-within:border-emerald-400 focus-within:shadow-[0_0_16px_rgba(16,185,129,0.35)]',
    purple:  'focus-within:border-purple-400 focus-within:shadow-[0_0_16px_rgba(168,85,247,0.35)]',
    pink:    'focus-within:border-pink-400 focus-within:shadow-[0_0_16px_rgba(244,114,182,0.35)]',
    amber:   'focus-within:border-amber-400 focus-within:shadow-[0_0_16px_rgba(245,158,11,0.35)]',
    blue:    'focus-within:border-blue-400 focus-within:shadow-[0_0_16px_rgba(59,130,246,0.35)]',
    rose:    'focus-within:border-rose-400 focus-within:shadow-[0_0_16px_rgba(244,63,94,0.35)]',
  };

  const focusClass = accentClasses[accent] || accentClasses.cyan;

  return (
    <div className={`relative rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl transition-all duration-200 ${focusClass}`}>
      {/* Icon */}
      {Icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          <Icon size={16} />
        </div>
      )}

      {/* Input */}
      <input
        name={name}
        type={showToggle ? (showValue ? 'text' : 'password') : type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className={`w-full rounded-2xl py-3.5 ${Icon ? 'pl-11' : 'pl-4'} ${showToggle ? 'pr-12' : 'pr-4'} text-sm text-white placeholder-slate-400 bg-transparent outline-none`}
      />

      {/* Password Toggle */}
      {showToggle && (
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors p-1"
        >
          {showValue ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      )}
    </div>
  );
};

/* ════════════════════════════════════════════
   MAIN REGISTER COMPONENT
════════════════════════════════════════════ */
const Register = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('STUDENT');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '', email: '', password: '', phone_number: '', department: '',
    student_id: '', course: '', year_semester: '', faculty_id: '', designation: ''
  });

  const handleChange = (field) => (e) => setFormData({ ...formData, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.post('/auth/register', { ...formData, role });
      setSuccess(true);
      toast.success('Registration successful! 🎉', {
        style: {
          background: 'linear-gradient(135deg, #10B981, #06B6D4, #3B82F6)',
          color: '#fff',
          borderRadius: '16px',
          fontWeight: 700,
          boxShadow: '0 8px 32px rgba(6,182,212,0.45)',
        },
        iconTheme: { primary: '#fff', secondary: '#10B981' },
      });

      setTimeout(() => {
        navigate('/login', { state: { registeredEmail: formData.email } });
      }, 1800);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed', {
        style: {
          background: 'linear-gradient(135deg, #ef4444, #f43f5e, #f97316)',
          color: '#fff',
          borderRadius: '16px',
          fontWeight: 700,
          boxShadow: '0 8px 32px rgba(239,68,68,0.45)',
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const perks = [
    { text: 'Free forever plan', icon: CheckCircle, color: '#34d399', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)' },
    { text: 'Instant Access (No OTP)', icon: Shield, color: '#22d3ee', bg: 'rgba(6,182,212,0.12)', border: 'rgba(6,182,212,0.3)' },
    { text: 'Setup in 2 minutes', icon: Zap, color: '#fbbf24', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-10 relative overflow-hidden">
      <Toaster position="top-center" />

      {/* High-Performance Background */}
      <PageBackground variant={role === 'STUDENT' ? 'blue' : 'purple'} />

      {/* Card Container */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative w-full max-w-2xl z-10"
      >
        {/* Soft Static Glowing Halo */}
        <div 
          className="absolute -inset-1 rounded-[36px] opacity-60 blur-xl pointer-events-none"
          style={{
            background: role === 'STUDENT' 
              ? 'linear-gradient(135deg, rgba(6,182,212,0.5), rgba(59,130,246,0.5), rgba(139,92,246,0.4))'
              : 'linear-gradient(135deg, rgba(139,92,246,0.5), rgba(217,70,239,0.5), rgba(244,63,94,0.4))',
          }}
        />

        {/* Card Body */}
        <div
          className="relative rounded-3xl overflow-hidden backdrop-blur-2xl shadow-2xl"
          style={{
            background: 'rgba(2, 6, 23, 0.82)',
            border: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          {/* Top Rainbow Line */}
          <div className="h-[3px] w-full header-rainbow-border" />

          <div className="relative p-6 sm:p-9">
            {/* Top Navigation */}
            <div className="flex items-center justify-between mb-6">
              <Link
                to="/"
                className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-400 transition-colors group"
              >
                <ArrowLeft
                  size={14}
                  className="group-hover:-translate-x-1 transition-transform duration-200"
                />
                <span>Back to home</span>
              </Link>

              {/* Logo Badge */}
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-500 p-[1.5px] flex items-center justify-center">
                  <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center">
                    <span className="text-white font-black text-xs">ST</span>
                  </div>
                </div>
                <span className="font-black text-sm bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  STSU
                </span>
              </div>
            </div>

            {/* Registration Success Overlay */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 z-30 flex flex-col items-center justify-center p-8 rounded-3xl bg-slate-950/95 backdrop-blur-2xl text-center"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: [0, 1.25, 1], rotate: [0, 10, 0] }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500 to-cyan-400 p-[2px] shadow-2xl shadow-emerald-500/40 mb-4 flex items-center justify-center"
                  >
                    <div className="w-full h-full rounded-[22px] bg-slate-950 flex items-center justify-center">
                      <CheckCircle className="text-emerald-400" size={38} />
                    </div>
                  </motion.div>

                  <h3 className="text-2xl sm:text-3xl font-black text-white mb-2">
                    Registration Successful! 🎉
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-sm mb-6 leading-relaxed">
                    Your STSU account has been created. Redirecting you to the login page...
                  </p>

                  <div className="w-56 h-2 rounded-full bg-white/10 overflow-hidden relative">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500"
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 1.6, ease: 'easeInOut' }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Header */}
            <div className="mb-6 text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-black mb-1 bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                Create Your Account
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 flex items-center justify-center sm:justify-start space-x-2">
                <span>Join the university support platform</span>
                <span className="text-cyan-400">•</span>
                <span className="text-purple-300 font-semibold">Instant password login</span>
                <Sparkles size={13} className="text-yellow-400" />
              </p>
            </div>

            {/* Role Switcher */}
            <div className="flex p-1 mb-6 rounded-2xl bg-slate-950/80 border border-white/10">
              {[
                { id: 'STUDENT', label: 'Student Portal', icon: GraduationCap, activeBg: 'bg-gradient-to-r from-cyan-500 to-blue-600' },
                { id: 'FACULTY', label: 'Faculty Portal', icon: Briefcase, activeBg: 'bg-gradient-to-r from-purple-500 to-pink-600' },
              ].map(({ id, label, icon: Icon, activeBg }) => {
                const isActive = role === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRole(id)}
                    className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center space-x-2 ${
                      isActive ? `${activeBg} text-white shadow-md` : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Full Name */}
                <GlassRegisterInput
                  name="full_name"
                  icon={User}
                  placeholder="Full Name"
                  accent="emerald"
                  value={formData.full_name}
                  onChange={handleChange('full_name')}
                />

                {/* University Email */}
                <GlassRegisterInput
                  name="email"
                  type="email"
                  icon={Mail}
                  placeholder="University Email"
                  accent="cyan"
                  value={formData.email}
                  onChange={handleChange('email')}
                />

                {/* Role Specific Dynamic Fields */}
                {role === 'STUDENT' ? (
                  <>
                    <GlassRegisterInput
                      name="student_id"
                      icon={GraduationCap}
                      placeholder="Student ID / Roll No."
                      accent="purple"
                      value={formData.student_id}
                      onChange={handleChange('student_id')}
                    />
                    <GlassRegisterInput
                      name="course"
                      icon={BookOpen}
                      placeholder="Course (e.g. BCA, BTech)"
                      accent="pink"
                      value={formData.course}
                      onChange={handleChange('course')}
                    />
                  </>
                ) : (
                  <>
                    <GlassRegisterInput
                      name="faculty_id"
                      icon={Briefcase}
                      placeholder="Faculty Employee ID"
                      accent="purple"
                      value={formData.faculty_id}
                      onChange={handleChange('faculty_id')}
                    />
                    <GlassRegisterInput
                      name="designation"
                      icon={Award}
                      placeholder="Designation (e.g. Professor)"
                      accent="pink"
                      value={formData.designation}
                      onChange={handleChange('designation')}
                    />
                  </>
                )}

                {/* Department */}
                <GlassRegisterInput
                  name="department"
                  icon={Building}
                  placeholder="Department (e.g. Computer Science)"
                  accent="amber"
                  value={formData.department}
                  onChange={handleChange('department')}
                />

                {/* Phone Number */}
                <GlassRegisterInput
                  name="phone_number"
                  type="tel"
                  icon={Phone}
                  placeholder="Phone Number"
                  accent="blue"
                  value={formData.phone_number}
                  onChange={handleChange('phone_number')}
                />

                {/* Password (Full Width) */}
                <div className="sm:col-span-2">
                  <GlassRegisterInput
                    name="password"
                    type="password"
                    icon={Lock}
                    placeholder="Secure Password (min 8 characters)"
                    accent="rose"
                    value={formData.password}
                    onChange={handleChange('password')}
                    showToggle
                    showValue={showPassword}
                    onToggle={() => setShowPassword(!showPassword)}
                  />
                </div>
              </div>

              {/* Perks Badges */}
              <div className="flex flex-wrap gap-2 pt-1 pb-1">
                {perks.map((p) => {
                  const Icon = p.icon;
                  return (
                    <div
                      key={p.text}
                      className="flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md"
                      style={{
                        background: p.bg,
                        border: `1px solid ${p.border}`,
                        color: p.color,
                      }}
                    >
                      <Icon size={12} />
                      <span>{p.text}</span>
                    </div>
                  );
                })}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl font-black text-slate-950 text-sm shadow-xl transition-transform active:scale-[0.98] hover:scale-[1.01] flex items-center justify-center space-x-2 mt-2 disabled:opacity-70"
                style={{
                  background: role === 'STUDENT'
                    ? 'linear-gradient(135deg, #38bdf8, #818cf8, #c084fc)'
                    : 'linear-gradient(135deg, #c084fc, #f472b6, #fb923c)',
                  boxShadow: '0 8px 25px rgba(56, 189, 248, 0.35)',
                }}
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Creating your account...</span>
                  </div>
                ) : (
                  <>
                    <Sparkles size={16} />
                    <span>Create Account & Get Started →</span>
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center space-x-3 my-5">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs font-semibold text-purple-300">
                Already registered?
              </span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Login Link */}
            <p className="text-center text-xs sm:text-sm text-slate-400">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-bold text-cyan-400 hover:text-cyan-300 hover:underline"
              >
                Sign in here →
              </Link>
            </p>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
              {[
                { icon: Shield, text: 'Instant Access', color: '#34d399' },
                { icon: Building, text: 'University Portal', color: '#38bdf8' },
                { icon: Sparkles, text: 'Zero Setup Delay', color: '#c084fc' },
              ].map(({ icon: I, text, color }) => (
                <div
                  key={text}
                  className="flex items-center space-x-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/5 border border-white/10"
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

export default Register;
