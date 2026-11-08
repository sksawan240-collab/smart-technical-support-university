import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import axiosInstance from '../services/axiosInstance';
import toast, { Toaster } from 'react-hot-toast';

const OTPVerification = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || '';
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  if (!email) navigate('/register');

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosInstance.post('/auth/verify-otp', { email, otp_code: otp });
      toast.success('Account verified!');
      setTimeout(() => navigate('/login'), 3000);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Invalid OTP code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-primary-900">
      <Toaster />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card max-w-md w-full p-10 text-center">
        <ShieldCheck size={48} className="mx-auto text-primary-500 mb-6" />
        <h2 className="text-2xl font-bold mb-2">Verify Your Email</h2>
        <p className="text-slate-500 text-sm mb-8">We sent a 6-digit code to {email}.</p>

        <form onSubmit={handleVerify} className="space-y-6">
          <input type="text" maxLength="6" required value={otp} onChange={e => setOtp(e.target.value)} className="w-full text-center tracking-[1em] font-mono text-2xl bg-white/50 dark:bg-primary-900/50 border border-slate-300 dark:border-white/20 rounded-xl py-4 outline-none focus:ring-2 focus:ring-primary-500" placeholder="------" />
          <button type="submit" disabled={loading || otp.length < 6} className="w-full py-3 rounded-xl text-white font-bold bg-primary-500 hover:bg-primary-600 disabled:opacity-50 transition-all shadow-lg">
            {loading ? 'Verifying...' : 'Verify Account'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default OTPVerification;