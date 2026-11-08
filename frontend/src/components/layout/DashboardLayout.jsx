import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Bell, Search, UserCircle, Sun, Moon, Wifi, WifiOff, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import { Toaster } from 'react-hot-toast';

const DashboardLayout = () => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const role = localStorage.getItem('role') || 'STUDENT';

  // Always ensure dark class is set on root for vibrant cyber aesthetic
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const roleColors = {
    ADMIN: 'from-rose-500 via-pink-500 to-amber-400',
    FACULTY: 'from-purple-500 via-indigo-500 to-cyan-400',
    STUDENT: 'from-cyan-400 via-blue-500 to-purple-500',
  };

  const roleBadge = {
    ADMIN: 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-rose-500/20 shadow-sm',
    FACULTY: 'bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-purple-500/20 shadow-sm',
    STUDENT: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-cyan-500/20 shadow-sm',
  };

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  const notifications = [
    { id: 1, text: 'Ticket status updated by assigned faculty lead', time: '2m ago', color: 'text-cyan-400', dot: 'bg-cyan-400' },
    { id: 2, text: 'Campus Core Network Router operating at peak speed', time: '14m ago', color: 'text-emerald-400', dot: 'bg-emerald-400' },
    { id: 3, text: 'AI Autonomous Dispatcher resolved 42 tickets today', time: '1h ago', color: 'text-purple-400', dot: 'bg-purple-400' },
  ];

  return (
    <div 
      className="flex h-screen overflow-hidden text-slate-100 relative"
      style={{
        background: 'linear-gradient(135deg, #050814 0%, #090e24 25%, #140b28 50%, #07172c 75%, #050814 100%)',
      }}
    >
      {/* ── AMBIENT ANIMATED COSMIC GLOW ORBS ── */}
      <motion.div 
        animate={{ 
          scale: [1, 1.25, 1],
          x: [0, 40, 0],
          y: [0, 30, 0]
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed top-0 right-10 w-[550px] h-[550px] rounded-full blur-[140px] pointer-events-none opacity-25"
        style={{ background: 'radial-gradient(circle, #38bdf8 0%, #818cf8 60%, transparent 80%)' }}
      />
      <motion.div 
        animate={{ 
          scale: [1.2, 1, 1.2],
          x: [0, -30, 0],
          y: [0, -40, 0]
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed bottom-0 left-20 w-[600px] h-[600px] rounded-full blur-[150px] pointer-events-none opacity-25"
        style={{ background: 'radial-gradient(circle, #c084fc 0%, #ec4899 50%, transparent 80%)' }}
      />
      <motion.div 
        animate={{ 
          opacity: [0.15, 0.3, 0.15],
          scale: [0.9, 1.1, 0.9]
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="fixed top-1/2 left-1/3 w-[450px] h-[450px] rounded-full blur-[130px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, #10b981 0%, #06b6d4 50%, transparent 80%)' }}
      />

      <Toaster
        position="top-right"
        toastOptions={{
          style: { 
            borderRadius: '16px', 
            background: 'rgba(15, 23, 42, 0.95)', 
            color: '#38bdf8',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            backdropFilter: 'blur(16px)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
          },
        }}
      />

      {/* Colorful Animated Sidebar */}
      <Sidebar />

      <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
        {/* ── TOP HEADER WITH RAINBOW GLOW ACCENT ── */}
        <header className="relative h-20 flex items-center justify-between px-6 md:px-8 flex-shrink-0">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-2xl border-b border-cyan-500/20 shadow-lg shadow-black/40" />
          <div className="absolute top-0 left-0 right-0 h-[2.5px] header-rainbow-border" />

          {/* Quick Search */}
          <div className="relative z-10 w-72 md:w-96 hidden md:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400" size={17} />
            <input
              type="text"
              placeholder="Search campus resources, tickets, labs..."
              className="w-full bg-slate-900/80 border border-cyan-500/25 rounded-2xl py-2.5 pl-10 pr-4 text-xs font-semibold outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/30 transition-all placeholder-cyan-300/40 text-cyan-100 shadow-inner"
            />
          </div>

          {/* Right Controls */}
          <div className="relative z-10 flex items-center space-x-3.5 ml-auto">
            {/* Online Indicator */}
            <motion.div
              className={`hidden sm:flex items-center space-x-1.5 text-xs font-black px-3 py-1.5 rounded-full border ${
                isOnline 
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-emerald-500/20 shadow-sm' 
                  : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
              }`}
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {isOnline ? <Wifi size={13} className="text-emerald-400" /> : <WifiOff size={13} />}
              <span>{isOnline ? 'Campus Link: Active' : 'Disconnected'}</span>
            </motion.div>

            {/* Notifications Button */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2.5 rounded-2xl border border-purple-500/30 bg-purple-500/10 text-purple-300 hover:border-purple-400 hover:bg-purple-500/20 transition-all shadow-md"
              >
                <Bell size={18} />
                <motion.span
                  animate={{ scale: [1, 1.35, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  className="absolute top-1.5 right-1.5 h-2.5 w-2.5 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full border-2 border-slate-950 shadow-md shadow-pink-500/50"
                />
              </motion.button>

              {/* Notifications Dropdown */}
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-14 w-84 sm:w-96 bg-slate-950/95 border border-purple-500/30 rounded-3xl shadow-2xl shadow-purple-950/80 backdrop-blur-2xl overflow-hidden z-50 p-1"
                  >
                    <div className="p-4 border-b border-purple-500/20 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Sparkles size={16} className="text-purple-400" />
                        <h3 className="font-black text-sm text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">
                          Live Portal Alerts
                        </h3>
                      </div>
                      <span className="text-[11px] text-cyan-400 font-bold cursor-pointer hover:underline">
                        Acknowledge All
                      </span>
                    </div>

                    <div className="divide-y divide-purple-500/10 max-h-72 overflow-y-auto">
                      {notifications.map((n, i) => (
                        <motion.div
                          key={n.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-start space-x-3 p-4 hover:bg-purple-500/10 transition-colors cursor-pointer"
                        >
                          <div className={`w-2.5 h-2.5 ${n.dot} rounded-full mt-1.5 flex-shrink-0 shadow-lg`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-slate-200">{n.text}</p>
                            <p className="text-[10px] text-slate-400 mt-1 font-mono">{n.time}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Profile Pill */}
            <motion.div
              whileHover={{ scale: 1.04 }}
              className="flex items-center space-x-3 pl-3.5 border-l border-cyan-500/25 cursor-pointer group"
            >
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-purple-300 group-hover:from-cyan-200 group-hover:to-pink-200 transition-colors">
                  {role} Portal
                </p>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${roleBadge[role] || roleBadge.STUDENT}`}>
                  {role}
                </span>
              </div>
              <div className="relative">
                <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${roleColors[role] || roleColors.STUDENT} flex items-center justify-center shadow-lg shadow-cyan-500/20`}>
                  <UserCircle size={22} className="text-slate-950 font-black" />
                </div>
                <motion.div
                  className="absolute inset-0 rounded-2xl opacity-60 blur-sm pointer-events-none"
                  style={{ background: 'linear-gradient(135deg, #38bdf8, #a855f7, #f43f5e)' }}
                  animate={{ opacity: [0.3, 0.7, 0.3] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                />
              </div>
            </motion.div>
          </div>
        </header>

        {/* ── MAIN DASHBOARD VIEWPORT ── */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
