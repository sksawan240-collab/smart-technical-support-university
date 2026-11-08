import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, Users, Ticket, BarChart3, Settings, 
  MessageSquare, BookOpen, LogOut, ChevronLeft, ChevronRight, 
  Laptop, Sparkles, ShieldCheck, Zap
} from 'lucide-react';

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const userRole = localStorage.getItem('role') || 'STUDENT';
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login');
  };

  const navLinks = {
    ADMIN: [
      { name: 'Command Center', icon: LayoutDashboard, path: '/admin/dashboard', color: 'from-cyan-400 to-blue-500' },
      { name: 'Analytics & Logs', icon: BarChart3, path: '/admin/dashboard', color: 'from-purple-400 to-pink-500' },
    ],
    STUDENT: [
      { name: 'My Dashboard', icon: LayoutDashboard, path: '/student/dashboard', color: 'from-cyan-400 to-blue-500' },
      { name: 'AI Support Agent', icon: MessageSquare, path: '/student/ai-assistant', color: 'from-purple-400 to-indigo-500' },
      { name: 'New Request', icon: Zap, path: '/student/tickets/new', color: 'from-emerald-400 to-teal-500' },
    ],
    FACULTY: [
      { name: 'Triage Workstation', icon: LayoutDashboard, path: '/faculty/dashboard', color: 'from-purple-400 to-pink-500' },
    ]
  };

  const links = navLinks[userRole] || [];

  return (
    <motion.aside 
      initial={false}
      animate={{ width: isCollapsed ? '80px' : '270px' }}
      className="h-screen rounded-none border-r border-cyan-500/20 flex flex-col relative z-40 transition-all duration-300 backdrop-blur-2xl"
      style={{
        background: 'linear-gradient(180deg, rgba(8, 12, 28, 0.95) 0%, rgba(12, 16, 38, 0.95) 100%)',
        boxShadow: '4px 0 25px rgba(0,0,0,0.5)'
      }}
    >
      {/* ── LOGO & COLLAPSE HEADER ── */}
      <div className="flex items-center justify-between p-5 border-b border-cyan-500/15">
        {!isCollapsed && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }} 
            animate={{ opacity: 1, x: 0 }} 
            className="flex items-center space-x-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Sparkles size={18} className="text-slate-950 font-black animate-spin" style={{ animationDuration: '8s' }} />
            </div>
            <div>
              <span className="font-black text-sm tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 block">
                STSU SYSTEM
              </span>
              <span className="text-[10px] font-bold text-cyan-400/80 uppercase tracking-widest block">
                {userRole} WORKSPACE
              </span>
            </div>
          </motion.div>
        )}

        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 text-cyan-300 transition-colors ml-auto"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* ── NAVIGATION LINKS ── */}
      <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center p-3 rounded-2xl transition-all duration-200 border ${
                  isActive 
                    ? 'bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/15 border-cyan-400/40 text-cyan-200 font-black shadow-lg shadow-cyan-500/15' 
                    : 'text-slate-400 hover:text-cyan-200 border-transparent hover:border-cyan-500/20 hover:bg-cyan-500/10'
                }`
              }
            >
              <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/20 flex items-center justify-center shrink-0 text-cyan-400">
                <Icon size={18} />
              </div>
              {!isCollapsed && (
                <span className="ml-3 text-xs font-bold truncate">
                  {link.name}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* ── LOGOUT FOOTER ── */}
      <div className="p-3 border-t border-rose-500/20">
        <button 
          onClick={handleLogout}
          className="flex items-center w-full p-3 rounded-2xl text-rose-400 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition-all shadow-md group"
        >
          <div className="w-8 h-8 rounded-xl bg-rose-500/20 flex items-center justify-center shrink-0 text-rose-400 group-hover:scale-110 transition-transform">
            <LogOut size={16} />
          </div>
          {!isCollapsed && (
            <span className="ml-3 text-xs font-black tracking-wide">
              Disconnect Session
            </span>
          )}
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
