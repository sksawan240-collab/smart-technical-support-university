import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PlusCircle, MessageSquare, Laptop, AlertCircle, Wifi, 
  Printer, Monitor, CheckCircle, Clock, Sparkles, Filter, 
  Search, ArrowRight, ShieldCheck, Activity, Bell, Zap, Radio,
  X, ExternalLink, RefreshCw, Calendar, Tag, CheckCircle2
} from 'lucide-react';
import axiosInstance from '../../services/axiosInstance';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const [tickets, setTickets] = useState([]);
  const [assets, setAssets] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ticketsRes, assetsRes, announcementsRes] = await Promise.allSettled([
        axiosInstance.get('/tickets/my-tickets'),
        axiosInstance.get('/assets/'),
        axiosInstance.get('/announcements/active'),
      ]);

      if (ticketsRes.status === 'fulfilled') setTickets(ticketsRes.value.data || []);
      if (assetsRes.status === 'fulfilled') setAssets(assetsRes.value.data || []);
      if (announcementsRes.status === 'fulfilled') setAnnouncements(announcementsRes.value.data || []);
    } catch (error) {
      toast.error("Could not sync dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getStatusColor = (status) => {
    if (status === 'RESOLVED' || status === 'CLOSED') {
      return { bg: 'rgba(16,185,129,0.2)', text: '#34d399', border: 'rgba(16,185,129,0.4)', shadow: 'rgba(16,185,129,0.2)' };
    }
    if (status === 'IN PROGRESS' || status === 'ASSIGNED') {
      return { bg: 'rgba(245,158,11,0.2)', text: '#fbbf24', border: 'rgba(245,158,11,0.4)', shadow: 'rgba(245,158,11,0.2)' };
    }
    return { bg: 'rgba(6,182,212,0.2)', text: '#22d3ee', border: 'rgba(6,182,212,0.4)', shadow: 'rgba(6,182,212,0.2)' };
  };

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.ticket_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = tickets.filter(t => t.status === 'OPEN' || t.status === 'ASSIGNED' || t.status === 'IN PROGRESS').length;
  const resolvedCount = tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  return (
    <div className="space-y-8">
      {/* ── REAL CAMPUS BROADCAST ANNOUNCEMENT BANNER ── */}
      {announcements.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-3xl border border-purple-500/40 backdrop-blur-2xl flex items-center justify-between gap-4 shadow-lg shadow-purple-900/30"
          style={{
            background: 'linear-gradient(90deg, rgba(88, 28, 135, 0.45) 0%, rgba(67, 56, 202, 0.4) 50%, rgba(15, 23, 42, 0.8) 100%)'
          }}
        >
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/25 border border-purple-400/40 text-purple-300 flex items-center justify-center shrink-0 shadow-md">
              <Bell size={20} className="animate-bounce" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">
                {announcements[0].title || 'Campus IT Notification'}
              </span>
              <p className="text-xs sm:text-sm text-cyan-100 font-semibold line-clamp-1">
                {announcements[0].message}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono font-bold text-purple-300/80 shrink-0 hidden sm:inline">
            {new Date(announcements[0].created_at).toLocaleDateString()}
          </span>
        </motion.div>
      )}

      {/* ── HERO WELCOME PANEL ── */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative p-8 md:p-10 rounded-3xl overflow-hidden shadow-2xl border border-cyan-500/30"
        style={{
          background: 'linear-gradient(135deg, rgba(12, 18, 42, 0.95) 0%, rgba(20, 16, 52, 0.9) 45%, rgba(8, 25, 45, 0.95) 100%)',
          boxShadow: '0 20px 60px -10px rgba(6, 182, 212, 0.35)',
        }}
      >
        <div className="absolute -right-16 -top-16 w-80 h-80 rounded-full bg-gradient-to-br from-cyan-400/20 via-purple-500/20 to-pink-500/20 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-16 w-72 h-72 rounded-full bg-blue-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full mb-4 bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-black shadow-md shadow-cyan-500/10">
            <Radio size={14} className="text-cyan-400 animate-ping" />
            <span>Student Support Center • Live Database Connected</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black mb-3 tracking-tight leading-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300">
              Welcome to{' '}
            </span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
              STSU Portal
            </span>
          </h1>
          <p className="text-sm sm:text-base text-cyan-100/90 mb-7 leading-relaxed max-w-2xl font-medium">
            Track real-time resolution steps for your university technical requests, or troubleshoot instantly with our AI assistant.
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/student/tickets/new')} 
              className="px-6 py-3.5 rounded-2xl font-black text-sm text-slate-950 flex items-center gap-2.5 shadow-xl shadow-cyan-500/30"
              style={{ background: 'linear-gradient(135deg, #22d3ee, #38bdf8, #818cf8)' }}
            >
              <PlusCircle size={18} /> 
              <span>Submit New Ticket</span>
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/student/ai-assistant')} 
              className="px-6 py-3.5 rounded-2xl font-black text-sm text-purple-200 flex items-center gap-2.5 backdrop-blur-xl border border-purple-500/40 hover:border-pink-400 shadow-lg shadow-purple-950/40"
              style={{ background: 'linear-gradient(135deg, rgba(88, 28, 135, 0.4), rgba(49, 46, 129, 0.4))' }}
            >
              <Sparkles size={17} className="text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
              <span>Ask AI Troubleshooter</span>
            </motion.button>

            <motion.button 
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={fetchData}
              className="p-3.5 rounded-2xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 transition-colors shadow-md"
              title="Refresh Data"
            >
              <RefreshCw size={17} className={loading ? "animate-spin text-cyan-400" : ""} />
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* ── REAL METRICS ROW ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {[
          { title: 'Total Requests Filed', value: tickets.length, sub: 'Logged in system', color: '#38bdf8', icon: Laptop, border: 'border-cyan-500/30', bg: 'rgba(56, 189, 248, 0.1)' },
          { title: 'In Progress / Pending', value: activeCount, sub: 'Active diagnostics', color: '#fbbf24', icon: Clock, border: 'border-amber-500/30', bg: 'rgba(251, 191, 36, 0.1)' },
          { title: 'Resolved & Closed', value: resolvedCount, sub: 'Successfully verified', color: '#34d399', icon: CheckCircle2, border: 'border-emerald-500/30', bg: 'rgba(52, 211, 153, 0.1)' },
        ].map((m, idx) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -3, scale: 1.02 }}
              className={`p-6 rounded-3xl backdrop-blur-2xl border ${m.border} flex items-center justify-between relative overflow-hidden shadow-xl`}
              style={{
                background: 'linear-gradient(135deg, rgba(10, 15, 35, 0.85) 0%, rgba(18, 14, 45, 0.8) 100%)',
              }}
            >
              <div 
                className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full blur-2xl pointer-events-none"
                style={{ background: m.bg }}
              />
              <div>
                <span className="text-xs uppercase font-black tracking-wider text-slate-300">{m.title}</span>
                <div className="text-4xl font-black mt-1" style={{ color: m.color }}>{m.value}</div>
                <span className="text-[11px] font-medium text-slate-400 mt-1 block">{m.sub}</span>
              </div>
              <div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center border shadow-lg"
                style={{ 
                  background: m.bg, 
                  borderColor: m.color, 
                  color: m.color,
                  boxShadow: `0 0 20px ${m.bg}`
                }}
              >
                <Icon size={26} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── REAL CAMPUS INFRASTRUCTURE ASSETS LIST ── */}
      {assets.length > 0 && (
        <div 
          className="p-6 rounded-3xl border border-cyan-500/30 backdrop-blur-2xl shadow-xl"
          style={{
            background: 'linear-gradient(135deg, rgba(8, 14, 34, 0.85) 0%, rgba(15, 12, 40, 0.8) 100%)'
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center border border-cyan-500/30">
                <Activity size={17} />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-teal-200 to-indigo-300">
                  Live Campus Facilities & Lab Workstations
                </h3>
                <p className="text-[11px] text-slate-400">Operational status of university terminals, routers, and lecture displays</p>
              </div>
            </div>
            <span className="text-xs text-emerald-300 font-black flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              {assets.filter(a => a.status === 'ACTIVE').length} Units Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {assets.map((asset) => (
              <motion.div
                key={asset._id || asset.name}
                whileHover={{ scale: 1.02 }}
                className="p-4 rounded-2xl border border-cyan-500/20 flex flex-col justify-between space-y-2 transition-all shadow-md"
                style={{
                  background: 'rgba(5, 10, 26, 0.7)'
                }}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-200 truncate max-w-[150px]">{asset.name}</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                      asset.status === 'ACTIVE' 
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-emerald-500/20 shadow-sm' 
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}>
                      {asset.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-purple-300/80 font-medium mt-1">📍 {asset.location}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{asset.type}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ── REAL TICKETS SECTION & FILTERS ── */}
      <div 
        className="p-6 sm:p-8 rounded-3xl border border-purple-500/30 backdrop-blur-2xl space-y-6 shadow-xl"
        style={{
          background: 'linear-gradient(135deg, rgba(8, 12, 32, 0.85) 0%, rgba(16, 12, 42, 0.8) 100%)'
        }}
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-purple-500/20">
          <div>
            <h3 className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-cyan-300">
              Your Support Requests
            </h3>
            <p className="text-xs sm:text-sm text-cyan-200/70 mt-0.5">
              Click on any request to view live diagnostics and resolution details
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3.5 top-2.5 text-cyan-400" size={16} />
              <input 
                type="text" 
                placeholder="Search ticket ID or keyword..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950/80 border border-cyan-500/30 rounded-xl py-2 pl-10 pr-4 text-xs font-semibold text-cyan-100 placeholder-cyan-300/40 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30"
              />
            </div>

            {/* Filter buttons */}
            <div className="flex space-x-1 bg-slate-950/90 p-1 rounded-xl border border-purple-500/30 text-xs font-bold">
              {['ALL', 'OPEN', 'IN PROGRESS', 'RESOLVED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    statusFilter === status 
                      ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-black shadow-md shadow-cyan-500/20' 
                      : 'text-slate-400 hover:text-cyan-300'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tickets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading ? (
            <div className="col-span-full py-14 text-center">
              <RefreshCw className="animate-spin text-cyan-400 mx-auto mb-2" size={24} />
              <p className="text-cyan-200 text-sm font-semibold">Loading real ticket stream from database...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="col-span-full py-14 text-center rounded-2xl border border-cyan-500/20 bg-slate-950/50">
              <Ticket className="mx-auto text-purple-400 mb-2 opacity-50" size={32} />
              <p className="text-cyan-200 text-sm font-bold">No support requests found</p>
              <p className="text-slate-400 text-xs mt-1">Submit a new request or adjust your search filter above.</p>
            </div>
          ) : (
            filteredTickets.map((t) => {
              const statusCfg = getStatusColor(t.status);
              return (
                <motion.div
                  key={t.ticket_id}
                  whileHover={{ y: -4, scale: 1.015 }}
                  onClick={() => setSelectedTicket(t)}
                  className="p-5 rounded-2xl border border-cyan-500/25 cursor-pointer relative overflow-hidden flex flex-col justify-between space-y-4 shadow-lg group transition-all"
                  style={{
                    background: 'linear-gradient(135deg, rgba(8, 14, 35, 0.8) 0%, rgba(18, 12, 45, 0.75) 100%)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-cyan-400 bg-cyan-500/15 px-2.5 py-1 rounded-lg border border-cyan-500/30">
                      {t.ticket_id}
                    </span>
                    <span 
                      className="text-xs font-black px-2.5 py-1 rounded-full border shadow-sm"
                      style={{ 
                        background: statusCfg.bg, 
                        color: statusCfg.text, 
                        borderColor: statusCfg.border,
                        boxShadow: `0 0 10px ${statusCfg.shadow}`
                      }}
                    >
                      {t.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-cyan-100 group-hover:text-cyan-300 transition-colors line-clamp-1">
                      {t.title}
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                      {t.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-purple-500/20 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="text-purple-300 font-semibold">{t.category || 'General'}</span>
                    <span className="flex items-center gap-1 text-cyan-400 font-bold group-hover:translate-x-1 transition-transform">
                      Inspect <ArrowRight size={12} />
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* ── REAL TICKET INSPECTION MODAL ── */}
      <AnimatePresence>
        {selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl p-6 sm:p-8 rounded-3xl border border-cyan-500/40 shadow-2xl relative"
              style={{
                background: 'linear-gradient(135deg, rgba(8, 14, 38, 0.98) 0%, rgba(18, 12, 48, 0.98) 100%)',
                boxShadow: '0 25px 60px rgba(6, 182, 212, 0.3)'
              }}
            >
              <button
                onClick={() => setSelectedTicket(null)}
                className="absolute top-5 right-5 text-slate-400 hover:text-cyan-300"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-xs font-black text-cyan-400 bg-cyan-500/15 px-2.5 py-1 rounded-lg border border-cyan-500/30">
                  {selectedTicket.ticket_id}
                </span>
                <span className="text-xs font-black px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  {selectedTicket.category || 'General IT'}
                </span>
                <span className="text-xs font-black px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  {selectedTicket.status}
                </span>
              </div>

              <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 mt-2">
                {selectedTicket.title}
              </h3>

              <div className="mt-4 p-4 rounded-2xl bg-slate-950/80 border border-purple-500/20 space-y-3">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Priority: <strong className="text-cyan-300">{selectedTicket.priority}</strong></span>
                  <span>Created: <strong className="text-purple-300">{new Date(selectedTicket.created_at || Date.now()).toLocaleDateString()}</strong></span>
                </div>
                <div className="border-t border-purple-500/20 pt-2">
                  <p className="text-xs text-cyan-100 font-mono leading-relaxed whitespace-pre-wrap">
                    {selectedTicket.description}
                  </p>
                </div>
              </div>

              {selectedTicket.resolution_notes && (
                <div className="mt-4 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-xs">
                  <span className="text-emerald-300 font-black block mb-1">Official Resolution Diagnostics:</span>
                  <p className="text-emerald-100 font-medium">{selectedTicket.resolution_notes}</p>
                </div>
              )}

              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="px-5 py-2.5 rounded-xl text-xs font-black text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-500 shadow-lg shadow-cyan-500/25"
                >
                  Close Inspection
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StudentDashboard;
