import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, CheckCircle, ArrowLeft, Sparkles, Send } from 'lucide-react';
import axiosInstance from '../../services/axiosInstance';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const CreateTicket = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({ 
    title: '', 
    category: 'Wi-Fi and Internet', 
    priority: 'MEDIUM', 
    description: '' 
  });

  const categories = [
    "Computer Hardware", "Software Installation", "Wi-Fi and Internet", 
    "Network Connectivity", "University Portal", "LMS Issues", 
    "Printer Problems", "Smart Classroom", "Other Technical Issues"
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const ticketRes = await axiosInstance.post('/tickets/new', formData);
      const ticketId = ticketRes.data.ticket_id;

      if (file) {
        const fileData = new FormData();
        fileData.append('file', file);
        await axiosInstance.post(`/tickets/${ticketId}/upload`, fileData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      toast.success('Support request submitted successfully! 🎉');
      navigate('/student/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* ── HEADER ── */}
      <div className="flex items-center gap-4">
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate(-1)} 
          className="p-3 bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 rounded-2xl hover:bg-cyan-500/25 transition-all shadow-md"
        >
          <ArrowLeft size={20} />
        </motion.button>
        <div>
          <h1 className="text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300">
            Submit Support Request
          </h1>
          <p className="text-cyan-200/70 font-medium text-xs sm:text-sm mt-0.5">
            Provide detailed information for instant AI prioritization and dispatch.
          </p>
        </div>
      </div>

      {/* ── FORM CONTAINER ── */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="p-8 md:p-10 rounded-3xl border border-cyan-500/30 backdrop-blur-2xl shadow-2xl relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(8, 14, 35, 0.9) 0%, rgba(18, 12, 45, 0.88) 100%)',
          boxShadow: '0 25px 60px rgba(6, 182, 212, 0.25)'
        }}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-black uppercase tracking-wider mb-2 text-cyan-300">
              Issue Title <span className="text-rose-400">*</span>
            </label>
            <input 
              required 
              type="text" 
              maxLength={100}
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
              className="w-full bg-slate-950/80 border border-cyan-500/30 rounded-2xl p-4 text-xs font-semibold text-cyan-100 placeholder-cyan-300/40 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30 transition-all shadow-inner" 
              placeholder="e.g., Cannot authenticate onto Campus Eduroam Wi-Fi" 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-2 text-purple-300">
                Issue Category
              </label>
              <select 
                value={formData.category} 
                onChange={e => setFormData({...formData, category: e.target.value})} 
                className="w-full bg-slate-950/80 border border-purple-500/30 rounded-2xl p-4 text-xs font-semibold text-purple-200 outline-none focus:border-purple-400 transition-all"
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-2 text-amber-300">
                Priority Level
              </label>
              <select 
                value={formData.priority} 
                onChange={e => setFormData({...formData, priority: e.target.value})} 
                className="w-full bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 text-xs font-semibold text-amber-200 outline-none focus:border-amber-400 transition-all"
              >
                <option value="LOW">Low - General inquiry</option>
                <option value="MEDIUM">Medium - Partial disruption</option>
                <option value="HIGH">High - Complete workstation down</option>
                <option value="CRITICAL">Critical - Campus exam / security emergency</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black uppercase tracking-wider mb-2 text-cyan-300">
              Detailed Description <span className="text-rose-400">*</span>
            </label>
            <textarea 
              required 
              rows="5" 
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
              className="w-full bg-slate-950/80 border border-cyan-500/30 rounded-2xl p-4 text-xs font-semibold text-cyan-100 placeholder-cyan-300/40 outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30 transition-all resize-none shadow-inner" 
              placeholder="Describe what happened, classroom/lab location, error codes, and steps to reproduce..." 
            />
          </div>

          <div>
             <label className="block text-xs font-black uppercase tracking-wider mb-2 text-slate-300">
               Attachments (Screenshots / Logs)
             </label>
             <div className="border-2 border-dashed border-cyan-500/30 bg-slate-950/50 rounded-2xl p-8 text-center hover:border-cyan-400 transition-colors relative cursor-pointer group shadow-inner">
              <input 
                type="file" 
                onChange={e => setFile(e.target.files[0])} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                accept=".jpg,.png,.pdf,.txt" 
              />
              {file ? (
                <div className="flex flex-col items-center text-emerald-400">
                  <CheckCircle size={40} className="mb-2 animate-bounce" />
                  <span className="font-extrabold text-sm">{file.name}</span>
                  <span className="text-xs text-slate-400 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-cyan-300/70 group-hover:text-cyan-200 transition-colors">
                  <UploadCloud size={38} className="mb-2 text-cyan-400 group-hover:scale-110 transition-transform" />
                  <span className="font-bold text-sm text-cyan-200">Click or drag screenshot / file here</span>
                  <span className="text-xs text-slate-400 mt-1">Supports PNG, JPG, PDF up to 5MB</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-purple-500/20">
            <button 
              type="button" 
              onClick={() => navigate(-1)} 
              className="px-6 py-3 font-bold text-xs text-slate-400 hover:text-cyan-300 transition-colors rounded-xl"
            >
              Cancel
            </button>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit" 
              disabled={loading} 
              className="px-8 py-3.5 rounded-2xl font-black text-xs text-slate-950 flex items-center gap-2 shadow-xl shadow-cyan-500/30 transition-all disabled:opacity-70"
              style={{ background: 'linear-gradient(135deg, #22d3ee, #38bdf8, #818cf8)' }}
            >
              <Send size={15} />
              <span>{loading ? 'Submitting...' : 'Submit Request'}</span>
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateTicket;
