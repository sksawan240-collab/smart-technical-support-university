import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, AlertCircle, CheckCircle } from 'lucide-react';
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
      // 1. Create the Ticket
      const ticketRes = await axiosInstance.post('/tickets/new', formData);
      const ticketId = ticketRes.data.ticket_id;

      // 2. Upload file if exists
      if (file) {
        const fileData = new FormData();
        fileData.append('file', file);
        await axiosInstance.post(`/tickets/${ticketId}/upload`, fileData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      toast.success('Ticket submitted successfully!');
      navigate('/student/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Submit a Request</h1>
        <p className="text-slate-500 mt-1">Provide details about the technical issue you are facing.</p>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div>
            <label className="block text-sm font-bold mb-2">Issue Title</label>
            <input 
              required type="text" maxLength={100}
              value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
              className="w-full bg-slate-50 dark:bg-primary-900/50 border border-slate-300 dark:border-white/20 rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="e.g., Cannot connect to Library Wi-Fi"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold mb-2">Category</label>
              <select 
                value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                className="w-full bg-slate-50 dark:bg-primary-900/50 border border-slate-300 dark:border-white/20 rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary-500"
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-2">Priority Level</label>
              <select 
                value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}
                className="w-full bg-slate-50 dark:bg-primary-900/50 border border-slate-300 dark:border-white/20 rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="LOW">Low - General inquiry</option>
                <option value="MEDIUM">Medium - Partial disruption</option>
                <option value="HIGH">High - Complete disruption</option>
                <option value="CRITICAL">Critical - Security or Campus-wide issue</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold mb-2">Detailed Description</label>
            <textarea 
              required rows={5}
              value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full bg-slate-50 dark:bg-primary-900/50 border border-slate-300 dark:border-white/20 rounded-xl p-3 outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              placeholder="Please describe the steps to reproduce the issue..."
            />
          </div>

          <div className="border-2 border-dashed border-slate-300 dark:border-white/20 rounded-xl p-6 text-center hover:bg-slate-50 dark:hover:bg-primary-800/30 transition-colors relative cursor-pointer">
            <input 
              type="file" 
              onChange={e => setFile(e.target.files[0])}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              accept=".jpg,.png,.pdf,.txt"
            />
            {file ? (
              <div className="flex flex-col items-center text-emerald-500">
                <CheckCircle size={32} className="mb-2" />
                <span className="font-bold">{file.name}</span>
                <span className="text-xs text-slate-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
              </div>
            ) : (
              <div className="flex flex-col items-center text-slate-500">
                <UploadCloud size={32} className="mb-2" />
                <span className="font-bold">Click or drag file to upload screenshot</span>
                <span className="text-xs mt-1">PNG, JPG, PDF up to 5MB</span>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-slate-200 dark:border-white/10">
            <button type="button" onClick={() => navigate(-1)} className="px-6 py-3 font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary-500/30 transition-all">
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>

        </form>
      </motion.div>
    </div>
  );
};

export default CreateTicket;