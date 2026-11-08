import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Sparkles, Terminal, ArrowLeft } from 'lucide-react';
import axiosInstance from '../../services/axiosInstance';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const AIAssistant = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hello! I am your STSU AI Support Agent. Are you experiencing issues with campus Wi-Fi, LMS access, lab workstation GPUs, or password reset today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setLoading(true);

    try {
      const response = await axiosInstance.post('/ai/chat', { message: userMessage });
      setMessages(prev => [...prev, { role: 'ai', text: response.data.response }]);
    } catch (error) {
      toast.error('AI Service Connection Error');
      setMessages(prev => [...prev, { role: 'ai', text: 'I am currently unable to reach the neural inference endpoint. Please submit a support ticket if your issue is urgent.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[84vh] flex flex-col rounded-3xl border border-cyan-500/30 shadow-2xl overflow-hidden backdrop-blur-2xl"
         style={{
           background: 'linear-gradient(135deg, rgba(8, 14, 35, 0.95) 0%, rgba(18, 12, 45, 0.95) 100%)',
           boxShadow: '0 25px 60px rgba(6, 182, 212, 0.25)'
         }}>
      {/* ── CHAT HEADER ── */}
      <div className="p-5 border-b border-cyan-500/25 flex items-center justify-between shadow-md relative"
           style={{
             background: 'linear-gradient(90deg, rgba(14, 20, 50, 0.9) 0%, rgba(25, 15, 60, 0.9) 100%)'
           }}>
        <div className="flex items-center gap-3.5">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/student/dashboard')}
            className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 hover:bg-cyan-500/25"
          >
            <ArrowLeft size={18} />
          </motion.button>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-500 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-cyan-500/30">
            <Bot size={22} />
          </div>
          <div>
            <h3 className="font-black text-lg text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-300 flex items-center gap-2">
              Smart IT Troubleshooter <Sparkles size={16} className="text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
            </h3>
            <p className="text-[11px] text-cyan-200/70 font-semibold">Gemini AI Knowledge Dispatcher & Diagnostics</p>
          </div>
        </div>

        <span className="text-[10px] font-black px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          Active Engine
        </span>
      </div>

      {/* ── CHAT STREAM ── */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {messages.map((msg, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className={`flex items-start gap-3.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'ai' && (
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/40 text-purple-300 flex items-center justify-center shrink-0 shadow-md">
                <Bot size={18} />
              </div>
            )}

            <div
              className={`max-w-[80%] sm:max-w-[70%] p-4 rounded-3xl text-xs sm:text-sm font-medium leading-relaxed shadow-lg ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold shadow-cyan-500/20 rounded-tr-none'
                  : 'bg-slate-950/80 border border-purple-500/30 text-cyan-100 rounded-tl-none shadow-purple-950/40'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>

            {msg.role === 'user' && (
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center shrink-0 shadow-md">
                <User size={18} />
              </div>
            )}
          </motion.div>
        ))}

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/40 text-purple-300 flex items-center justify-center">
              <Bot size={18} />
            </div>
            <div className="p-4 rounded-3xl bg-slate-950/80 border border-purple-500/30 text-xs text-purple-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>Analyzing university IT knowledgebase...</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ── CHAT INPUT BAR ── */}
      <form onSubmit={handleSend} className="p-4 border-t border-cyan-500/20 bg-slate-950/90 flex items-center gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a technical question (e.g., 'How do I set up VPN for lab access?')..."
          className="flex-1 bg-slate-900 border border-cyan-500/30 rounded-2xl py-3 px-4 text-xs font-semibold text-cyan-100 placeholder-cyan-300/40 outline-none focus:border-cyan-400 shadow-inner"
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          disabled={loading || !input.trim()}
          className="px-5 py-3 rounded-2xl font-black text-xs text-slate-950 flex items-center gap-2 shadow-lg shadow-cyan-500/30 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #22d3ee, #38bdf8, #818cf8)' }}
        >
          <Send size={15} />
          <span className="hidden sm:inline">Send</span>
        </motion.button>
      </form>
    </div>
  );
};

export default AIAssistant;
