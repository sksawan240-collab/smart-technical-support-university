import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Ticket, CheckCircle, Clock, Search, Filter, AlertTriangle, 
  Sparkles, Monitor, Laptop, Zap, Bell, CheckCircle2, ChevronRight,
  ShieldCheck, RefreshCw, Send, X, UserCheck, Layers, Eye,
  Wrench, Activity, Check, ArrowRight
} from 'lucide-react';
import axiosInstance from '../../services/axiosInstance';
import toast from 'react-hot-toast';

const FacultyDashboard = () => {
  const [assignedTickets, setAssignedTickets] = useState([]);
  const [queueTickets, setQueueTickets] = useState([]);
  const [assets, setAssets] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('assigned'); // 'assigned' | 'queue' | 'assets'
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  
  // Inspection & Resolution Modals
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [resolving, setResolving] = useState(false);
  const [claimingId, setClaimingId] = useState(null);

  // Urgent Hotline Modal
  const [showUrgentModal, setShowUrgentModal] = useState(false);
  const [urgentRoom, setUrgentRoom] = useState('');
  const [urgentDesc, setUrgentDesc] = useState('');

  const fetchFacultyData = async () => {
    setLoading(true);
    try {
      const [assignedRes, queueRes, assetsRes, annRes] = await Promise.allSettled([
        axiosInstance.get('/tickets/assigned'),
        axiosInstance.get('/tickets/queue'),
        axiosInstance.get('/assets/'),
        axiosInstance.get('/announcements/active'),
      ]);

      if (assignedRes.status === 'fulfilled') setAssignedTickets(assignedRes.value.data || []);
      if (queueRes.status === 'fulfilled') {
        const unassigned = (queueRes.value.data || []).filter(t => !t.assigned_to && t.status !== 'RESOLVED');
        setQueueTickets(unassigned);
      }
      if (assetsRes.status === 'fulfilled') setAssets(assetsRes.value.data || []);
      if (annRes.status === 'fulfilled') setAnnouncements(annRes.value.data || []);
    } catch (error) {
      toast.error('Could not sync faculty workstation data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchFacultyData(); 
  }, []);

  const handleClaimTicket = async (ticketId) => {
    setClaimingId(ticketId);
    try {
      await axiosInstance.put(`/tickets/${ticketId}/assign-self`);
      toast.success(`Ticket ${ticketId} claimed and added to your assigned list! ⚡`);
      await fetchFacultyData();
      setActiveTab('assigned');
    } catch (error) {
      toast.error('Failed to claim ticket.');
    } finally {
      setClaimingId(null);
    }
  };

  const handleResolve = async (ticketId) => {
    setResolving(true);
    try {
      await axiosInstance.put(`/tickets/${ticketId}/status`, { 
        status: 'RESOLVED',
        resolution_notes: resolutionNote || 'Diagnosed and resolved by faculty workstation lead.'
      });
      toast.success('Incident verified & marked as RESOLVED 🎉');
      setSelectedTicket(null);
      setResolutionNote('');
      fetchFacultyData();
    } catch (error) {
      toast.error('Failed to update ticket status.');
    } finally {
      setResolving(false);
    }
  };

  const handleUpdateStatusInProgress = async (ticketId) => {
    try {
      await axiosInstance.put(`/tickets/${ticketId}/status`, { 
        status: 'IN PROGRESS',
        resolution_notes: 'Faculty lead has commenced diagnostic and repair triage.'
      });
      toast.success('Incident status updated to IN PROGRESS 🔧');
      fetchFacultyData();
      if (selectedTicket) {
        setSelectedTicket(prev => prev ? { ...prev, status: 'IN PROGRESS' } : null);
      }
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleToggleAssetMaintenance = async (asset) => {
    const newStatus = asset.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE';
    try {
      await axiosInstance.put(`/assets/${asset._id}/status`, { status: newStatus });
      toast.success(`${asset.name} status updated to ${newStatus}`);
      fetchFacultyData();
    } catch (error) {
      toast.error('Failed to update asset status');
    }
  };

  const handleUrgentClassroomAlert = async (e) => {
    e.preventDefault();
    if (!urgentRoom || !urgentDesc) return;
    try {
      await axiosInstance.post('/tickets/new', {
        title: `URGENT CLASSROOM: ${urgentRoom}`,
        description: urgentDesc,
        category: 'Classroom Emergency',
        priority: 'CRITICAL',
      });
      toast.success('Classroom emergency ticket dispatched to Central IT with High Priority!');
      setShowUrgentModal(false);
      setUrgentRoom('');
      setUrgentDesc('');
      fetchFacultyData();
    } catch (error) {
      toast.error('Failed to submit urgent alert.');
    }
  };

  const resolutionTemplates = [
    { text: 'Workstation GPU driver & OS kernel re-installed and verified.', color: 'from-cyan-500/20 to-blue-500/20 text-cyan-300 border-cyan-400/30' },
    { text: 'HDMI & Audio AV cables replaced in classroom lecture podium.', color: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-400/30' },
    { text: 'User permission group updated in LDAP / Active Directory.', color: 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-400/30' },
    { text: 'Hardware diagnostic passed, station returned to operational service.', color: 'from-emerald-500/20 to-teal-500/20 text-emerald-300 border-emerald-400/30' },
    { text: 'Campus eduroam Wi-Fi adapter network certificates refreshed.', color: 'from-pink-500/20 to-rose-500/20 text-pink-300 border-pink-400/30' },
  ];

  const currentList = activeTab === 'assigned' ? assignedTickets : queueTickets;

  const filteredTickets = currentList.filter(t => {
    const matchesSearch = t.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.ticket_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.category?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const totalAssignedCount = assignedTickets.length;
  const pendingTriageCount = assignedTickets.filter(t => t.status !== 'RESOLVED' && t.status !== 'CLOSED').length;
  const resolvedCount = assignedTickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;
  const queueCount = queueTickets.length;

  return (
    <div className="space-y-8">
      {/* ── REAL CAMPUS BROADCAST ANNOUNCEMENT BANNER ── */}
      {announcements.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-3xl border border-purple-500/40 backdrop-blur-2xl flex items-center justify-between gap-4 shadow-lg shadow-purple-950/40"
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

      {/* ── HEADER & URGENT HOTLINE ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-amber-200">
              Faculty Workstation
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-black bg-purple-500/20 border border-purple-400/40 text-purple-300 shadow-sm shadow-purple-500/20">
              Triage & Labs Command
            </span>
          </div>
          <p className="text-purple-200/70 text-sm mt-1 font-medium">
            Real-time incident resolution, lab workstation health monitoring, and immediate classroom dispatch.
          </p>
        </div>

        {/* 1-Tap Urgent Classroom Alert Button */}
        <div className="flex items-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={fetchFacultyData}
            className="p-3 rounded-2xl bg-purple-500/15 border border-purple-400/30 text-purple-300 hover:text-purple-100 hover:bg-purple-500/25 transition-all shadow-md"
            title="Refresh Real-Time Data"
          >
            <RefreshCw size={17} className={loading ? "animate-spin text-purple-400" : ""} />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setShowUrgentModal(true)}
            className="px-5 py-3 rounded-2xl font-black text-xs sm:text-sm text-slate-950 flex items-center space-x-2 shadow-xl shadow-rose-600/30"
            style={{
              background: 'linear-gradient(135deg, #f43f5e, #fb7185, #f59e0b)',
            }}
          >
            <AlertTriangle size={18} className="animate-bounce" />
            <span>Classroom Urgent Hotline</span>
          </motion.button>
        </div>
      </div>

      {/* ── METRICS STRIP ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'My Assigned Incidents', value: totalAssignedCount, sub: 'Assigned to your profile', color: '#38bdf8', icon: Ticket, border: 'border-cyan-500/30', bg: 'rgba(56, 189, 248, 0.15)' },
          { title: 'Pending Active Triage', value: pendingTriageCount, sub: 'Awaiting resolution', color: '#fbbf24', icon: Clock, border: 'border-amber-500/30', bg: 'rgba(251, 191, 36, 0.15)' },
          { title: 'Resolved Incidents', value: resolvedCount, sub: 'Closed with notes', color: '#34d399', icon: CheckCircle, border: 'border-emerald-500/30', bg: 'rgba(52, 211, 153, 0.15)' },
          { title: 'Unassigned Pool Queue', value: queueCount, sub: 'Available to claim', color: '#c084fc', icon: Sparkles, border: 'border-purple-500/30', bg: 'rgba(192, 132, 252, 0.15)' },
        ].map((m, i) => {
          const Icon = m.icon;
          return (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -3, scale: 1.02 }}
              className={`p-5 rounded-3xl backdrop-blur-2xl border ${m.border} relative overflow-hidden shadow-xl`}
              style={{
                background: 'linear-gradient(135deg, rgba(12, 10, 35, 0.85) 0%, rgba(20, 12, 45, 0.8) 100%)',
              }}
            >
              <div 
                className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full blur-2xl pointer-events-none"
                style={{ background: m.bg }}
              />
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black uppercase tracking-wider text-slate-300">{m.title}</span>
                <div 
                  className="w-9 h-9 rounded-xl flex items-center justify-center border shadow-md"
                  style={{ background: m.bg, borderColor: m.color, color: m.color }}
                >
                  <Icon size={17} />
                </div>
              </div>
              <p className="text-3xl font-black" style={{ color: m.color }}>{m.value}</p>
              <p className="text-[11px] text-slate-400 font-medium mt-1">{m.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* ── TABS NAVIGATION ── */}
      <div 
        className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-3xl border border-purple-500/30 backdrop-blur-2xl shadow-xl"
        style={{
          background: 'linear-gradient(135deg, rgba(10, 8, 30, 0.9) 0%, rgba(18, 12, 42, 0.9) 100%)'
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab('assigned')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center space-x-2 ${
              activeTab === 'assigned'
                ? 'bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 text-slate-950 shadow-lg shadow-purple-500/30'
                : 'text-purple-300 hover:text-white hover:bg-purple-500/15'
            }`}
          >
            <UserCheck size={15} />
            <span>My Assigned Incidents ({totalAssignedCount})</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab('queue')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center space-x-2 ${
              activeTab === 'queue'
                ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg shadow-cyan-500/30'
                : 'text-cyan-300 hover:text-white hover:bg-cyan-500/15'
            }`}
          >
            <Zap size={15} />
            <span>Unassigned Pool Queue ({queueCount})</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab('assets')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center space-x-2 ${
              activeTab === 'assets'
                ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30'
                : 'text-emerald-300 hover:text-white hover:bg-emerald-500/15'
            }`}
          >
            <Monitor size={15} />
            <span>Department Lab Assets ({assets.length})</span>
          </motion.button>
        </div>

        {activeTab !== 'assets' && (
          <div className="flex items-center gap-2 px-2">
            <div className="relative w-48 sm:w-60">
              <Search className="absolute left-3 top-2.5 text-purple-400" size={14} />
              <input 
                type="text" 
                placeholder="Search ID, title, keyword..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950/80 border border-purple-500/30 rounded-xl py-2 pl-9 pr-3 text-xs font-semibold text-purple-100 placeholder-purple-300/40 outline-none focus:border-purple-400"
              />
            </div>
            <div className="flex space-x-1 bg-slate-950/80 p-1 rounded-xl border border-purple-500/30 text-[11px] font-bold">
              {['ALL', 'CRITICAL', 'HIGH'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    priorityFilter === p 
                      ? 'bg-purple-500 text-white font-black shadow-md' 
                      : 'text-slate-400 hover:text-purple-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── CONTENT SECTION ── */}
      {activeTab === 'assets' ? (
        /* ── DEPARTMENT LAB HARDWARE FLEET ── */
        <div 
          className="p-6 sm:p-8 rounded-3xl border border-emerald-500/30 backdrop-blur-2xl space-y-6 shadow-xl"
          style={{
            background: 'linear-gradient(135deg, rgba(8, 18, 30, 0.85) 0%, rgba(12, 16, 40, 0.8) 100%)'
          }}
        >
          <div className="flex justify-between items-center pb-4 border-b border-emerald-500/20">
            <div>
              <h2 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 flex items-center gap-2">
                <Monitor className="text-emerald-400" size={22} />
                Department Lab Hardware & Stations
              </h2>
              <p className="text-xs text-emerald-200/70 mt-0.5">Real-time status of lab computers, projectors, and server nodes.</p>
            </div>
            <span className="text-xs font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full">
              {assets.length} items registered
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assets.map((asset) => (
              <motion.div 
                key={asset._id}
                whileHover={{ y: -3, scale: 1.02 }}
                className="p-5 rounded-2xl border border-emerald-500/20 flex flex-col justify-between space-y-4 hover:border-emerald-400/40 transition-all shadow-lg"
                style={{
                  background: 'rgba(6, 12, 28, 0.75)'
                }}
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-mono font-black text-emerald-400 uppercase tracking-wide">{asset.type}</span>
                    <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border shadow-sm ${
                      asset.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                      asset.status === 'MAINTENANCE' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                      'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}>
                      {asset.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-cyan-100 text-sm mt-1.5">{asset.name}</h4>
                  <p className="text-xs text-purple-300/80 mt-1">📍 {asset.location}</p>
                  {asset.specifications && (
                    <p className="text-[11px] text-slate-300 mt-2 font-mono bg-purple-950/40 border border-purple-500/20 p-2.5 rounded-xl">
                      {asset.specifications}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-emerald-500/20 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Status Control:</span>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleToggleAssetMaintenance(asset)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 transition-all flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                  >
                    <Wrench size={13} />
                    <span>{asset.status === 'ACTIVE' ? 'Flag Maintenance' : 'Set Active'}</span>
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        /* ── TICKETS TABLE ── */
        <div 
          className="p-6 sm:p-8 rounded-3xl border border-purple-500/30 backdrop-blur-2xl space-y-6 shadow-xl"
          style={{
            background: 'linear-gradient(135deg, rgba(12, 10, 36, 0.85) 0%, rgba(18, 12, 48, 0.8) 100%)'
          }}
        >
          <div className="flex justify-between items-center pb-4 border-b border-purple-500/20">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center border border-purple-500/30">
                <Ticket size={18} />
              </div>
              <h2 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-amber-200">
                {activeTab === 'assigned' ? 'Incidents Assigned to You' : 'Unassigned Incoming Queue'}
              </h2>
            </div>
            <span className="text-xs font-bold text-purple-300 bg-purple-500/15 border border-purple-500/30 px-3 py-1 rounded-full">
              Showing {filteredTickets.length} of {currentList.length} tickets
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-purple-500/20 text-purple-300/80 text-xs uppercase tracking-wider">
                  <th className="pb-3 px-4 font-bold">Ticket ID</th>
                  <th className="pb-3 px-4 font-bold">Issue Details</th>
                  <th className="pb-3 px-4 font-bold">Category</th>
                  <th className="pb-3 px-4 font-bold">Priority</th>
                  <th className="pb-3 px-4 font-bold">Status</th>
                  <th className="pb-3 px-4 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-purple-500/10">
                {loading ? (
                  <tr><td colSpan="6" className="py-8 text-center text-purple-300 text-sm font-semibold">Syncing tickets from database...</td></tr>
                ) : filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-purple-200/70 text-sm">
                      {activeTab === 'assigned' 
                        ? 'No tickets currently assigned to you. Check the "Unassigned Pool Queue" tab to claim incoming issues!'
                        : 'No pending unassigned tickets in the pool. Great job!'}
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((t) => (
                    <tr key={t.ticket_id} className="hover:bg-purple-500/10 transition-colors group">
                      <td className="py-4 px-4 font-mono text-xs font-black text-cyan-400">
                        {t.ticket_id}
                      </td>
                      <td className="py-4 px-4 max-w-sm">
                        <p className="font-bold text-sm text-cyan-100 group-hover:text-cyan-300 transition-colors">{t.title}</p>
                        <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">{t.description}</p>
                        {t.creator_name && (
                          <p className="text-[10px] text-purple-300/80 mt-0.5 font-medium">Reported by: {t.creator_name}</p>
                        )}
                      </td>
                      <td className="py-4 px-4 text-xs text-purple-200 font-semibold">
                        {t.category || 'General'}
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-xs font-black px-2.5 py-1 rounded-full border shadow-sm ${
                          t.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-rose-500/20' :
                          t.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-amber-500/20' :
                          'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-cyan-500/20'
                        }`}>
                          {t.priority}
                        </span>
                      </td>
                      <td className="py-4 px-4 font-semibold text-xs">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black border ${
                          t.status === 'RESOLVED' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                          t.status === 'IN PROGRESS' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                          'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                        }`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {activeTab === 'queue' && (
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              disabled={claimingId === t.ticket_id}
                              onClick={() => handleClaimTicket(t.ticket_id)}
                              className="px-3.5 py-1.5 rounded-xl font-black text-xs bg-gradient-to-r from-purple-500 to-pink-500 text-white flex items-center gap-1 shadow-md shadow-purple-500/25 transition-all"
                            >
                              <Zap size={13} />
                              <span>{claimingId === t.ticket_id ? 'Claiming...' : 'Claim Ticket'}</span>
                            </motion.button>
                          )}

                          <motion.button
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.92 }}
                            onClick={() => {
                              setSelectedTicket(t);
                              setResolutionNote(t.resolution_notes || '');
                            }}
                            className="p-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/30 text-purple-200 transition-colors shadow-sm"
                            title="Inspect & Resolve Ticket"
                          >
                            <Eye size={16} />
                          </motion.button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── DETAILED TICKET INSPECTION & RESOLUTION MODAL ── */}
      <AnimatePresence>
        {selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl p-6 sm:p-8 rounded-3xl border border-purple-500/40 shadow-2xl relative max-h-[90vh] overflow-y-auto"
              style={{
                background: 'linear-gradient(135deg, rgba(14, 10, 42, 0.98) 0%, rgba(22, 12, 52, 0.98) 100%)',
                boxShadow: '0 25px 60px rgba(168, 85, 247, 0.3)'
              }}
            >
              <button
                onClick={() => setSelectedTicket(null)}
                className="absolute top-6 right-6 text-slate-400 hover:text-purple-300"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-xs font-black text-cyan-400 bg-cyan-500/20 px-2.5 py-1 rounded-lg border border-cyan-500/30">
                  {selectedTicket.ticket_id}
                </span>
                <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${
                  selectedTicket.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                  selectedTicket.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                  'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                }`}>
                  {selectedTicket.priority} Priority
                </span>
                <span className="text-xs font-black text-purple-300 px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30">
                  Status: {selectedTicket.status}
                </span>
              </div>

              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-amber-200 mt-2">
                {selectedTicket.title}
              </h3>

              <div className="mt-4 p-4 rounded-2xl bg-slate-950/80 border border-purple-500/25 space-y-3">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Reported By: <strong className="text-cyan-300">{selectedTicket.creator_name || selectedTicket.creator_email || 'Student'}</strong></span>
                  <span>Category: <strong className="text-purple-300">{selectedTicket.category || 'General'}</strong></span>
                </div>
                <div className="border-t border-purple-500/20 pt-2">
                  <p className="text-xs text-cyan-100 font-mono leading-relaxed whitespace-pre-wrap">
                    {selectedTicket.description}
                  </p>
                </div>
              </div>

              {selectedTicket.status === 'OPEN' && (
                <div className="mt-4 flex items-center justify-between p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs">
                  <span className="text-amber-300 font-bold">Incident is newly opened. Mark as under active triage?</span>
                  <button
                    onClick={() => handleUpdateStatusInProgress(selectedTicket.ticket_id)}
                    className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 font-black shadow-md shadow-amber-500/20"
                  >
                    Start Triage
                  </button>
                </div>
              )}

              {/* Fast 1-click templates */}
              <div className="mt-6 mb-3">
                <label className="text-xs font-black uppercase tracking-wider text-purple-300 block mb-2">
                  Quick AI-Assisted Resolution Notes:
                </label>
                <div className="flex flex-wrap gap-2">
                  {resolutionTemplates.map((tpl) => (
                    <button
                      key={tpl.text}
                      type="button"
                      onClick={() => setResolutionNote(tpl.text)}
                      className={`text-[11px] font-bold px-3 py-1.5 rounded-xl bg-gradient-to-r border transition-all text-left shadow-sm ${tpl.color}`}
                    >
                      + {tpl.text}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Enter diagnostic details and actions taken to resolve..."
                className="w-full p-3.5 rounded-2xl bg-slate-950 border border-purple-500/30 text-xs font-medium text-cyan-100 placeholder-purple-300/40 outline-none focus:border-emerald-400 mb-5 shadow-inner"
              />

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-purple-300"
                >
                  Close
                </button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  disabled={resolving}
                  onClick={() => handleResolve(selectedTicket.ticket_id)}
                  className="px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 flex items-center gap-1.5 shadow-xl shadow-emerald-500/25"
                >
                  <CheckCircle size={15} />
                  <span>{resolving ? 'Submitting...' : 'Mark as Resolved & Verified'}</span>
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── URGENT CLASSROOM ALERT MODAL ── */}
      <AnimatePresence>
        {showUrgentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md p-6 sm:p-8 rounded-3xl border border-rose-500/40 shadow-2xl relative"
              style={{
                background: 'linear-gradient(135deg, rgba(28, 8, 20, 0.98) 0%, rgba(40, 10, 25, 0.98) 100%)',
                boxShadow: '0 25px 60px rgba(244, 63, 94, 0.35)'
              }}
            >
              <button
                onClick={() => setShowUrgentModal(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-rose-300"
              >
                <X size={20} />
              </button>

              <div className="flex items-center space-x-2 text-rose-400 mb-2">
                <AlertTriangle size={22} className="animate-bounce" />
                <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-300 to-amber-200">
                  Classroom Urgent Dispatch
                </h3>
              </div>
              <p className="text-xs text-rose-200/80 mb-5 font-medium">
                Dispatches high-priority alert to on-campus emergency IT technicians for immediate response.
              </p>

              <form onSubmit={handleUrgentClassroomAlert} className="space-y-4">
                <div>
                  <label className="text-xs font-black text-rose-300 block mb-1">Room / Lecture Hall Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Auditorium Hall 2 / Lab 402"
                    value={urgentRoom}
                    onChange={(e) => setUrgentRoom(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-950 border border-rose-500/30 text-xs font-medium text-rose-100 placeholder-rose-300/40 outline-none focus:border-rose-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-rose-300 block mb-1">Issue Details</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g. Projector lamp blown or audio mic dead during lecture."
                    value={urgentDesc}
                    onChange={(e) => setUrgentDesc(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-950 border border-rose-500/30 text-xs font-medium text-rose-100 placeholder-rose-300/40 outline-none focus:border-rose-400"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowUrgentModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-rose-300"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    className="px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 flex items-center gap-1.5 shadow-lg shadow-rose-500/30"
                  >
                    <Send size={14} /> Dispatch Technician Now
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FacultyDashboard;
