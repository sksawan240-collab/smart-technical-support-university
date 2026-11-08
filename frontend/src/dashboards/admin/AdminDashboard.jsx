import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Ticket, Clock, AlertTriangle, PlusCircle, CheckCircle, 
  BarChart3, Activity, Shield, Server, Wifi, Cpu, Bell, 
  Download, Send, Sparkles, RefreshCw, Layers, CheckCircle2,
  Search, Filter, UserCheck, Plus, X, Eye, Wrench, FileText
} from 'lucide-react';
import axiosInstance from '../../services/axiosInstance';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [assets, setAssets] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Active view tab: 'tickets' | 'users' | 'assets' | 'broadcasts'
  const [activeTab, setActiveTab] = useState('tickets');

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');

  // New Announcement form
  const [announcementMsg, setAnnouncementMsg] = useState('');
  const [announcementTitle, setAnnouncementTitle] = useState('Campus IT Alert');
  const [announcementPriority, setAnnouncementPriority] = useState('NORMAL');
  const [broadcasting, setBroadcasting] = useState(false);

  // Selected Ticket for detail / assignment
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedFacultyForAssign, setSelectedFacultyForAssign] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [adminResolutionNote, setAdminResolutionNote] = useState('');

  // Add Asset Modal
  const [showAddAssetModal, setShowAddAssetModal] = useState(false);
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetType, setNewAssetType] = useState('Workstation Lab PC');
  const [newAssetLocation, setNewAssetLocation] = useState('');
  const [newAssetSpecs, setNewAssetSpecs] = useState('');
  const [addingAsset, setAddingAsset] = useState(false);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [metricsRes, ticketsRes, usersRes, assetsRes, annRes] = await Promise.allSettled([
        axiosInstance.get('/admin/metrics'),
        axiosInstance.get('/tickets/all'),
        axiosInstance.get('/users/all'),
        axiosInstance.get('/assets/'),
        axiosInstance.get('/announcements/active'),
      ]);

      if (metricsRes.status === 'fulfilled') setStats(metricsRes.value.data);
      if (ticketsRes.status === 'fulfilled') setTickets(ticketsRes.value.data || []);
      if (usersRes.status === 'fulfilled') setUsers(usersRes.value.data || []);
      if (assetsRes.status === 'fulfilled') setAssets(assetsRes.value.data || []);
      if (annRes.status === 'fulfilled') setAnnouncements(annRes.value.data || []);
    } catch (error) {
      toast.error('Could not sync admin telemetry data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!announcementMsg.trim()) return;
    setBroadcasting(true);
    try {
      await axiosInstance.post('/announcements/', {
        title: announcementTitle,
        message: announcementMsg,
        priority: announcementPriority,
      });
      toast.success('Campus-wide announcement broadcasted to all portals! 📢');
      setAnnouncementMsg('');
      setAnnouncementTitle('Campus IT Alert');
      const res = await axiosInstance.get('/announcements/active');
      setAnnouncements(res.data || []);
    } catch (error) {
      toast.error('Failed to broadcast announcement.');
    } finally {
      setBroadcasting(false);
    }
  };

  const handleAssignTicket = async (ticketId) => {
    if (!selectedFacultyForAssign) {
      toast.error('Please select a faculty member to assign.');
      return;
    }
    setAssigning(true);
    try {
      await axiosInstance.put(`/tickets/${ticketId}/assign`, {
        faculty_id: selectedFacultyForAssign,
      });
      toast.success('Ticket successfully assigned!');
      setSelectedTicket(null);
      fetchAdminData();
    } catch (error) {
      toast.error('Failed to assign ticket.');
    } finally {
      setAssigning(false);
    }
  };

  const handleAdminResolve = async (ticketId) => {
    try {
      await axiosInstance.put(`/tickets/${ticketId}/status`, {
        status: 'RESOLVED',
        resolution_notes: adminResolutionNote || 'Resolved by Central IT Administration.',
      });
      toast.success('Ticket marked as resolved.');
      setSelectedTicket(null);
      setAdminResolutionNote('');
      fetchAdminData();
    } catch (error) {
      toast.error('Failed to update status.');
    }
  };

  const handleAddAsset = async (e) => {
    e.preventDefault();
    if (!newAssetName || !newAssetLocation) return;
    setAddingAsset(true);
    try {
      await axiosInstance.post('/assets/', {
        name: newAssetName,
        type: newAssetType,
        location: newAssetLocation,
        specifications: newAssetSpecs,
        status: 'ACTIVE',
      });
      toast.success(`Asset "${newAssetName}" registered successfully!`);
      setShowAddAssetModal(false);
      setNewAssetName('');
      setNewAssetLocation('');
      setNewAssetSpecs('');
      fetchAdminData();
    } catch (error) {
      toast.error('Failed to create asset.');
    } finally {
      setAddingAsset(false);
    }
  };

  const handleToggleAssetStatus = async (asset) => {
    const newStatus = asset.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE';
    try {
      await axiosInstance.put(`/assets/${asset._id}/status`, { status: newStatus });
      toast.success(`${asset.name} status updated to ${newStatus}`);
      fetchAdminData();
    } catch (error) {
      toast.error('Failed to update asset status.');
    }
  };

  const handleExportCSV = () => {
    if (tickets.length === 0) {
      toast.error('No tickets to export.');
      return;
    }
    const headers = ['Ticket ID', 'Title', 'Category', 'Priority', 'Status', 'Creator', 'Created At'];
    const rows = tickets.map(t => [
      t.ticket_id,
      `"${(t.title || '').replace(/"/g, '""')}"`,
      t.category || '',
      t.priority || '',
      t.status || '',
      t.creator_name || t.creator_email || '',
      t.created_at ? new Date(t.created_at).toISOString() : ''
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `STSU_Audit_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Executive Audit Report exported as CSV! 📊');
  };

  const facultyUsers = users.filter(u => u.role === 'FACULTY');

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.ticket_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.creator_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    const matchesPriority = priorityFilter === 'ALL' || t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.department?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = userRoleFilter === 'ALL' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-8">
      {/* ── TOP HEADER & ACTIONS ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300">
              System Command Center
            </h1>
            <span className="px-3.5 py-1 rounded-full text-xs font-black bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 flex items-center gap-1.5 shadow-sm shadow-cyan-500/20">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>Real-Time Fleet</span>
            </span>
          </div>
          <p className="text-cyan-200/70 text-sm mt-1 font-medium">
            Enterprise database telemetrics, incident dispatch controller, user access registry, and infrastructure.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <motion.button 
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={fetchAdminData}
            className="p-3 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 hover:text-cyan-100 hover:bg-cyan-500/25 transition-all shadow-md"
            title="Refresh Real-Time Data"
          >
            <RefreshCw size={17} className={loading ? "animate-spin text-cyan-400" : ""} />
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleExportCSV}
            className="px-5 py-3 rounded-2xl font-black text-xs sm:text-sm text-slate-950 flex items-center gap-2 shadow-xl shadow-cyan-500/25"
            style={{ background: 'linear-gradient(135deg, #22d3ee, #38bdf8, #818cf8)' }}
          >
            <Download size={16} /> Export Audit CSV
          </motion.button>
        </div>
      </div>

      {/* ── LIVE CAMPUS BROADCAST BANNER ── */}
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
              <div className="text-[11px] font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">
                Active Broadcast: {announcements[0].title || 'Campus IT Notification'}
              </div>
              <p className="text-xs sm:text-sm text-cyan-100 font-semibold line-clamp-1">{announcements[0].message}</p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('broadcasts')}
            className="text-xs font-black text-purple-300 hover:text-pink-300 underline shrink-0 hidden sm:inline"
          >
            Manage Broadcasts
          </button>
        </motion.div>
      )}

      {/* ── CORE METRICS ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[
          { title: 'Total Registered Users', value: stats?.total_users ?? users.length, sub: `${facultyUsers.length} faculty leads registered`, icon: Users, color: '#38bdf8', border: 'border-cyan-500/30', bg: 'rgba(56, 189, 248, 0.15)' },
          { title: 'Active Open Incidents', value: stats?.open_tickets ?? tickets.filter(t => t.status !== 'RESOLVED' && t.status !== 'CLOSED').length, sub: 'Currently in queue or triage', icon: Ticket, color: '#10b981', border: 'border-emerald-500/30', bg: 'rgba(16, 185, 129, 0.15)' },
          { title: 'Critical Escalations', value: stats?.critical_tickets ?? tickets.filter(t => t.priority === 'CRITICAL' && t.status !== 'RESOLVED').length, sub: 'High urgency dispatch', icon: AlertTriangle, color: '#f43f5e', border: 'border-rose-500/30', bg: 'rgba(244, 63, 94, 0.15)' },
          { title: 'Resolved Incidents', value: stats?.resolved_tickets ?? tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length, sub: 'Verified & closed tickets', icon: CheckCircle, color: '#c084fc', border: 'border-purple-500/30', bg: 'rgba(192, 132, 252, 0.15)' },
        ].map((m, i) => {
          const Icon = m.icon;
          return (
            <motion.div 
              key={m.title}
              initial={{ opacity: 0, y: 15 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -3, scale: 1.02 }}
              className={`p-6 rounded-3xl backdrop-blur-2xl border ${m.border} relative overflow-hidden shadow-xl`}
              style={{
                background: 'linear-gradient(135deg, rgba(8, 14, 35, 0.85) 0%, rgba(18, 12, 45, 0.8) 100%)',
              }}
            >
              <div 
                className="absolute -right-6 -bottom-6 w-28 h-28 rounded-full blur-2xl pointer-events-none"
                style={{ background: m.bg }}
              />
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-slate-300 font-black tracking-wider uppercase">{m.title}</p>
                <div 
                  className="w-10 h-10 rounded-2xl flex items-center justify-center border shadow-md"
                  style={{ background: m.bg, borderColor: m.color, color: m.color }}
                >
                  <Icon size={20} />
                </div>
              </div>

              {loading && !stats ? (
                <div className="h-9 w-20 bg-cyan-500/10 animate-pulse rounded-lg" />
              ) : (
                <h3 className="text-4xl font-black" style={{ color: m.color }}>{m.value}</h3>
              )}
              <p className="text-xs text-slate-400 font-medium mt-1.5">{m.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {/* ── TABS NAVIGATION ── */}
      <div 
        className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-3xl border border-cyan-500/30 backdrop-blur-2xl shadow-xl"
        style={{
          background: 'linear-gradient(135deg, rgba(6, 12, 30, 0.9) 0%, rgba(15, 10, 40, 0.9) 100%)'
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab('tickets')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center space-x-2 ${
              activeTab === 'tickets' 
                ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg shadow-cyan-500/30' 
                : 'text-cyan-300 hover:text-white hover:bg-cyan-500/15'
            }`}
          >
            <Ticket size={15} />
            <span>University Tickets Hub ({tickets.length})</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center space-x-2 ${
              activeTab === 'users' 
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-slate-950 shadow-lg shadow-purple-500/30' 
                : 'text-purple-300 hover:text-white hover:bg-purple-500/15'
            }`}
          >
            <Users size={15} />
            <span>User Directory ({users.length})</span>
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
            <Server size={15} />
            <span>Hardware & Assets ({assets.length})</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab('broadcasts')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center space-x-2 ${
              activeTab === 'broadcasts' 
                ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 shadow-lg shadow-rose-500/30' 
                : 'text-rose-300 hover:text-white hover:bg-rose-500/15'
            }`}
          >
            <Bell size={15} />
            <span>Broadcasts & Alerts ({announcements.length})</span>
          </motion.button>
        </div>

        {activeTab === 'assets' && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddAssetModal(true)}
            className="px-4 py-2 rounded-2xl font-black text-xs bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 flex items-center gap-1.5 shadow-md shadow-cyan-500/20 mr-2"
          >
            <Plus size={15} /> Add Hardware Asset
          </motion.button>
        )}
      </div>

      {/* ── TAB 1: ALL UNIVERSITY TICKETS ── */}
      {activeTab === 'tickets' && (
        <div 
          className="p-6 sm:p-8 rounded-3xl border border-cyan-500/30 backdrop-blur-2xl space-y-6 shadow-xl"
          style={{
            background: 'linear-gradient(135deg, rgba(8, 12, 32, 0.85) 0%, rgba(16, 12, 42, 0.8) 100%)'
          }}
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-cyan-500/20">
            <div>
              <h2 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 flex items-center gap-2">
                <Ticket className="text-cyan-400" size={22} />
                University-Wide Incident Control
              </h2>
              <p className="text-xs text-cyan-200/70 mt-0.5">Real-time database records of all technical support requests.</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="absolute left-3 top-2.5 text-cyan-400" size={14} />
                <input
                  type="text"
                  placeholder="Search ID, title, student..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-950/80 border border-cyan-500/30 rounded-xl py-2 pl-9 pr-3 text-xs font-semibold text-cyan-100 placeholder-cyan-300/40 outline-none focus:border-cyan-400"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-950 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs font-semibold text-cyan-200 outline-none focus:border-cyan-400"
              >
                <option value="ALL">All Statuses</option>
                <option value="OPEN">Open</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="IN PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-slate-950 border border-cyan-500/30 rounded-xl px-3 py-2 text-xs font-semibold text-cyan-200 outline-none focus:border-cyan-400"
              >
                <option value="ALL">All Priorities</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-cyan-500/20 text-cyan-300/80 text-xs uppercase tracking-wider">
                  <th className="pb-3 px-4 font-bold">Ticket ID</th>
                  <th className="pb-3 px-4 font-bold">Issue Details</th>
                  <th className="pb-3 px-4 font-bold">Category</th>
                  <th className="pb-3 px-4 font-bold">Priority</th>
                  <th className="pb-3 px-4 font-bold">Assigned To</th>
                  <th className="pb-3 px-4 font-bold">Status</th>
                  <th className="pb-3 px-4 text-right font-bold">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-500/10">
                {loading ? (
                  <tr><td colSpan="7" className="py-8 text-center text-cyan-300 text-sm font-semibold">Syncing tickets from MongoDB...</td></tr>
                ) : filteredTickets.length === 0 ? (
                  <tr><td colSpan="7" className="py-12 text-center text-cyan-200/70 text-sm">No tickets found matching the criteria.</td></tr>
                ) : (
                  filteredTickets.map((t) => (
                    <tr key={t.ticket_id} className="hover:bg-cyan-500/10 transition-colors group">
                      <td className="py-4 px-4 font-mono text-xs font-black text-cyan-400">{t.ticket_id}</td>
                      <td className="py-4 px-4 max-w-xs">
                        <p className="font-bold text-sm text-cyan-100 group-hover:text-cyan-300 transition-colors">{t.title}</p>
                        <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">{t.description}</p>
                        <p className="text-[10px] text-purple-300 mt-0.5 font-medium">By: {t.creator_name || t.creator_email || 'Student'}</p>
                      </td>
                      <td className="py-4 px-4 text-xs text-purple-200 font-semibold">{t.category || 'General'}</td>
                      <td className="py-4 px-4">
                        <span className={`text-xs font-black px-2.5 py-1 rounded-full border shadow-sm ${
                          t.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-rose-500/20' :
                          t.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-amber-500/20' :
                          'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-cyan-500/20'
                        }`}>
                          {t.priority}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-xs font-mono">
                        {t.assigned_to_email ? (
                          <span className="text-purple-300 font-bold bg-purple-500/15 px-2 py-0.5 rounded-lg border border-purple-500/30">
                            {t.assigned_to_email}
                          </span>
                        ) : (
                          <span className="text-slate-500 italic">Unassigned</span>
                        )}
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
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => {
                            setSelectedTicket(t);
                            setSelectedFacultyForAssign(t.assigned_to || '');
                            setAdminResolutionNote(t.resolution_notes || '');
                          }}
                          className="px-3 py-1.5 rounded-xl font-black text-xs bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/30 text-cyan-200 transition-all inline-flex items-center gap-1 shadow-sm"
                        >
                          <Eye size={13} /> Inspect / Assign
                        </motion.button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 2: USER DIRECTORY ── */}
      {activeTab === 'users' && (
        <div 
          className="p-6 sm:p-8 rounded-3xl border border-purple-500/30 backdrop-blur-2xl space-y-6 shadow-xl"
          style={{
            background: 'linear-gradient(135deg, rgba(12, 10, 36, 0.85) 0%, rgba(18, 12, 48, 0.8) 100%)'
          }}
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-purple-500/20">
            <div>
              <h2 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-amber-200 flex items-center gap-2">
                <Users className="text-purple-400" size={22} />
                User & Identity Directory
              </h2>
              <p className="text-xs text-purple-200/70 mt-0.5">All registered students, faculty members, and system administrators.</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative w-56">
                <Search className="absolute left-3 top-2.5 text-purple-400" size={14} />
                <input
                  type="text"
                  placeholder="Search user, email, dept..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-950/80 border border-purple-500/30 rounded-xl py-2 pl-9 pr-3 text-xs font-semibold text-purple-100 placeholder-purple-300/40 outline-none focus:border-purple-400"
                />
              </div>

              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="bg-slate-950 border border-purple-500/30 rounded-xl px-3 py-2 text-xs font-semibold text-purple-200 outline-none focus:border-purple-400"
              >
                <option value="ALL">All Roles</option>
                <option value="STUDENT">Students</option>
                <option value="FACULTY">Faculty</option>
                <option value="ADMIN">Admins</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((u) => (
              <motion.div
                key={u._id}
                whileHover={{ y: -3, scale: 1.02 }}
                className="p-5 rounded-2xl border border-purple-500/20 flex items-start space-x-3.5 hover:border-purple-400/40 transition-all shadow-lg"
                style={{
                  background: 'rgba(8, 12, 30, 0.75)'
                }}
              >
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-500 text-slate-950 font-black flex items-center justify-center shrink-0 shadow-md">
                  {u.full_name ? u.full_name.charAt(0).toUpperCase() : u.email.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-cyan-100 text-sm truncate">{u.full_name || 'Campus Member'}</h4>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border shadow-sm ${
                      u.role === 'ADMIN' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                      u.role === 'FACULTY' ? 'bg-purple-500/20 text-purple-300 border-purple-500/40' :
                      'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    }`}>
                      {u.role}
                    </span>
                  </div>
                  <p className="text-xs text-purple-200/80 truncate mt-0.5">{u.email}</p>
                  <p className="text-[11px] text-slate-400 mt-1 font-medium">
                    Dept: {u.department || 'General Academic'}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 3: CAMPUS HARDWARE & ASSETS ── */}
      {activeTab === 'assets' && (
        <div 
          className="p-6 sm:p-8 rounded-3xl border border-emerald-500/30 backdrop-blur-2xl space-y-6 shadow-xl"
          style={{
            background: 'linear-gradient(135deg, rgba(8, 18, 30, 0.85) 0%, rgba(12, 16, 40, 0.8) 100%)'
          }}
        >
          <div className="flex justify-between items-center pb-4 border-b border-emerald-500/20">
            <div>
              <h2 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 flex items-center gap-2">
                <Server className="text-emerald-400" size={22} />
                Campus Infrastructure & Hardware Fleet
              </h2>
              <p className="text-xs text-emerald-200/70 mt-0.5">Physical and virtual assets across lecture halls, computer labs, and data rooms.</p>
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
                    <span className="text-xs font-mono font-black text-emerald-400 uppercase">{asset.type}</span>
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
                    onClick={() => handleToggleAssetStatus(asset)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 transition-all flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
                  >
                    <Wrench size={13} />
                    <span>{asset.status === 'ACTIVE' ? 'Set Maintenance' : 'Set Active'}</span>
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 4: CAMPUS BROADCASTS & ALERTS ── */}
      {activeTab === 'broadcasts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Broadcast Publisher */}
          <div 
            className="lg:col-span-5 p-7 rounded-3xl border border-purple-500/30 backdrop-blur-2xl space-y-5 shadow-xl"
            style={{
              background: 'linear-gradient(135deg, rgba(14, 10, 38, 0.9) 0%, rgba(20, 12, 45, 0.9) 100%)'
            }}
          >
            <div>
              <div className="flex items-center space-x-2 text-purple-400 mb-1">
                <Bell size={20} className="animate-bounce" />
                <h3 className="text-base font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300 uppercase tracking-wider">
                  Publish Campus Announcement
                </h3>
              </div>
              <p className="text-xs text-purple-200/80">
                Pushes instantaneous banner alerts directly to Student and Faculty portal headers.
              </p>
            </div>

            <form onSubmit={handleBroadcast} className="space-y-4">
              <div>
                <label className="text-xs font-black text-purple-300 block mb-1">Alert Headline / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Campus Wi-Fi Scheduled Maintenance"
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-purple-500/30 text-xs font-medium text-cyan-100 placeholder-purple-300/40 outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="text-xs font-black text-purple-300 block mb-1">Severity / Priority</label>
                <select
                  value={announcementPriority}
                  onChange={(e) => setAnnouncementPriority(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-purple-500/30 text-xs font-medium text-purple-200 outline-none focus:border-purple-400"
                >
                  <option value="NORMAL">Normal Information</option>
                  <option value="HIGH">High Priority Warning</option>
                  <option value="CRITICAL">Critical Emergency Alert</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-black text-purple-300 block mb-1">Broadcast Message Body</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Type alert details and instructions for students & staff..."
                  value={announcementMsg}
                  onChange={(e) => setAnnouncementMsg(e.target.value)}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-purple-500/30 text-xs font-medium text-cyan-100 placeholder-purple-300/40 outline-none focus:border-purple-400"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={broadcasting}
                className="w-full py-3.5 rounded-2xl font-black text-xs bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 text-slate-950 flex items-center justify-center gap-2 shadow-xl shadow-purple-500/30 transition-all"
              >
                <Send size={15} />
                <span>{broadcasting ? 'Broadcasting...' : 'Broadcast to All Portals'}</span>
              </motion.button>
            </form>
          </div>

          {/* Right: Broadcast History */}
          <div 
            className="lg:col-span-7 p-7 rounded-3xl border border-cyan-500/30 backdrop-blur-2xl space-y-4 shadow-xl"
            style={{
              background: 'linear-gradient(135deg, rgba(8, 14, 34, 0.9) 0%, rgba(14, 12, 42, 0.9) 100%)'
            }}
          >
            <h3 className="text-base font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-purple-300 uppercase tracking-wider flex items-center gap-2">
              <Activity size={18} className="text-cyan-400" />
              Active Broadcast Stream ({announcements.length})
            </h3>

            <div className="space-y-3">
              {announcements.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">No active campus announcements currently.</p>
              ) : (
                announcements.map((a) => (
                  <div key={a._id} className="p-4 rounded-2xl bg-slate-950/80 border border-cyan-500/20 space-y-2 shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-cyan-200 text-sm">{a.title || 'Campus IT Alert'}</span>
                      <span className="text-[10px] text-purple-300 font-mono">
                        {a.created_at ? new Date(a.created_at).toLocaleString() : 'Recent'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200">{a.message}</p>
                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                      <span>Sender: <strong className="text-cyan-300">{a.created_by || 'Admin'}</strong></span>
                      <span className="text-purple-400 font-bold uppercase">{a.priority || 'NORMAL'}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── TICKET INSPECTION / ASSIGNMENT MODAL ── */}
      <AnimatePresence>
        {selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl p-6 sm:p-8 rounded-3xl border border-cyan-500/40 shadow-2xl relative max-h-[90vh] overflow-y-auto"
              style={{
                background: 'linear-gradient(135deg, rgba(8, 14, 38, 0.98) 0%, rgba(18, 12, 48, 0.98) 100%)',
                boxShadow: '0 25px 60px rgba(6, 182, 212, 0.3)'
              }}
            >
              <button
                onClick={() => setSelectedTicket(null)}
                className="absolute top-6 right-6 text-slate-400 hover:text-cyan-300"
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
                  {selectedTicket.priority}
                </span>
                <span className="text-xs font-black text-purple-300 px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30">
                  Status: {selectedTicket.status}
                </span>
              </div>

              <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 mt-2">
                {selectedTicket.title}
              </h3>

              <div className="mt-4 p-4 rounded-2xl bg-slate-950/80 border border-cyan-500/25 space-y-3">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Student: <strong className="text-cyan-300">{selectedTicket.creator_name || selectedTicket.creator_email || 'Student'}</strong></span>
                  <span>Category: <strong className="text-purple-300">{selectedTicket.category || 'General'}</strong></span>
                </div>
                <div className="border-t border-cyan-500/20 pt-2">
                  <p className="text-xs text-cyan-100 font-mono leading-relaxed whitespace-pre-wrap">
                    {selectedTicket.description}
                  </p>
                </div>
              </div>

              {/* Assignment Controls */}
              <div className="mt-6 p-4 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 space-y-3">
                <label className="text-xs font-black uppercase text-cyan-300 block">
                  Assign to Faculty Specialist / Technician:
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedFacultyForAssign}
                    onChange={(e) => setSelectedFacultyForAssign(e.target.value)}
                    className="flex-1 p-2.5 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs font-medium text-cyan-100 outline-none focus:border-cyan-400"
                  >
                    <option value="">-- Select Faculty Lead --</option>
                    {facultyUsers.map((f) => (
                      <option key={f._id} value={f._id}>
                        {f.full_name || f.email} ({f.department || 'General IT'})
                      </option>
                    ))}
                  </select>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={assigning}
                    onClick={() => handleAssignTicket(selectedTicket.ticket_id)}
                    className="px-4 py-2.5 rounded-xl font-black text-xs bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-md shadow-cyan-500/25"
                  >
                    {assigning ? 'Assigning...' : 'Assign'}
                  </motion.button>
                </div>
              </div>

              {/* Admin Direct Resolution */}
              <div className="mt-4 space-y-3">
                <label className="text-xs font-black text-purple-300 uppercase block">
                  Direct Admin Resolution Notes (Optional):
                </label>
                <textarea
                  rows={2}
                  value={adminResolutionNote}
                  onChange={(e) => setAdminResolutionNote(e.target.value)}
                  placeholder="Enter administrator resolution remarks..."
                  className="w-full p-3 rounded-xl bg-slate-950 border border-purple-500/30 text-xs font-medium text-cyan-100 placeholder-purple-300/40 outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-cyan-300"
                >
                  Close
                </button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => handleAdminResolve(selectedTicket.ticket_id)}
                  className="px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 flex items-center gap-1.5 shadow-xl shadow-emerald-500/25"
                >
                  <CheckCircle size={15} />
                  <span>Mark as Resolved</span>
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── ADD ASSET MODAL ── */}
      <AnimatePresence>
        {showAddAssetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md p-6 sm:p-8 rounded-3xl border border-cyan-500/40 shadow-2xl relative"
              style={{
                background: 'linear-gradient(135deg, rgba(8, 14, 38, 0.98) 0%, rgba(18, 12, 48, 0.98) 100%)',
                boxShadow: '0 25px 60px rgba(6, 182, 212, 0.3)'
              }}
            >
              <button
                onClick={() => setShowAddAssetModal(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-cyan-300"
              >
                <X size={20} />
              </button>

              <div className="flex items-center space-x-2 text-cyan-400 mb-2">
                <Server size={22} className="text-cyan-300" />
                <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-300">
                  Register Campus Asset
                </h3>
              </div>
              <p className="text-xs text-cyan-200/80 mb-4 font-medium">
                Add computer stations, projectors, or network routers to the central asset registry.
              </p>

              <form onSubmit={handleAddAsset} className="space-y-4">
                <div>
                  <label className="text-xs font-black text-cyan-300 block mb-1">Asset Name / Tag</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lab PC Station #42"
                    value={newAssetName}
                    onChange={(e) => setNewAssetName(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs font-medium text-cyan-100 placeholder-cyan-300/40 outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-cyan-300 block mb-1">Asset Type</label>
                  <select
                    value={newAssetType}
                    onChange={(e) => setNewAssetType(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs font-medium text-cyan-200 outline-none focus:border-cyan-400"
                  >
                    <option value="Workstation Lab PC">Workstation Lab PC</option>
                    <option value="Classroom 4K AV Projector">Classroom 4K AV Projector</option>
                    <option value="High-Throughput Wi-Fi AP">High-Throughput Wi-Fi AP</option>
                    <option value="GPU Compute Server Node">GPU Compute Server Node</option>
                    <option value="Network Core Switch">Network Core Switch</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black text-cyan-300 block mb-1">Physical Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Computer Science Lab 3, Rack 2"
                    value={newAssetLocation}
                    onChange={(e) => setNewAssetLocation(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs font-medium text-cyan-100 placeholder-cyan-300/40 outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-cyan-300 block mb-1">Hardware Specifications (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Core i9, 32GB RAM, RTX 4070"
                    value={newAssetSpecs}
                    onChange={(e) => setNewAssetSpecs(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-950 border border-cyan-500/30 text-xs font-medium text-cyan-100 placeholder-cyan-300/40 outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddAssetModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-cyan-300"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="submit"
                    disabled={addingAsset}
                    className="px-5 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 flex items-center gap-1.5 shadow-lg shadow-cyan-500/30"
                  >
                    <Plus size={14} />
                    <span>{addingAsset ? 'Registering...' : 'Register Asset'}</span>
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

export default AdminDashboard;
