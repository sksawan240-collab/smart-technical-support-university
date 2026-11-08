import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Github, Twitter, Linkedin, Mail, Phone, MapPin,
  ArrowRight, Zap, Shield, Heart, ExternalLink,
  BookOpen, Users, BarChart3, MessageSquare
} from 'lucide-react';

const footerLinks = {
  Platform: [
    { label: 'Student Portal', to: '/register', icon: BookOpen },
    { label: 'Faculty Dashboard', to: '/login', icon: Users },
    { label: 'Admin Analytics', to: '/login', icon: BarChart3 },
    { label: 'AI Assistant', to: '/register', icon: MessageSquare },
  ],
  Support: [
    { label: 'Documentation', href: '#', icon: BookOpen },
    { label: 'Help Center', href: '#', icon: MessageSquare },
    { label: 'System Status', href: '#', icon: Zap },
    { label: 'Report a Bug', href: '#', icon: Shield },
  ],
  University: [
    { label: 'About STSU', href: '#', icon: null },
    { label: 'Privacy Policy', href: '#', icon: null },
    { label: 'Terms of Service', href: '#', icon: null },
    { label: 'Contact Us', href: '#', icon: null },
  ],
};

const socials = [
  { icon: Github, href: '#', label: 'GitHub', color: 'hover:text-slate-900 dark:hover:text-white' },
  { icon: Twitter, href: '#', label: 'Twitter', color: 'hover:text-sky-500' },
  { icon: Linkedin, href: '#', label: 'LinkedIn', color: 'hover:text-blue-600' },
  { icon: Mail, href: '#', label: 'Email', color: 'hover:text-purple-500' },
];

const stats = [
  { value: '1,250+', label: 'Active Users', color: 'from-blue-500 to-cyan-400' },
  { value: '8,400+', label: 'Tickets Resolved', color: 'from-purple-500 to-pink-500' },
  { value: '99.9%', label: 'Uptime SLA', color: 'from-emerald-500 to-teal-400' },
  { value: '<2h', label: 'Avg Resolution', color: 'from-orange-500 to-amber-400' },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const Footer = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <footer ref={ref} className="relative overflow-hidden mt-24">
      {/* Background gradient mesh */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 -z-10" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl -z-10" />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -z-10 -translate-x-1/2 -translate-y-1/2" />

      {/* Animated grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] -z-10"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Floating orbs */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full opacity-20 -z-10"
          style={{
            width: `${60 + i * 20}px`,
            height: `${60 + i * 20}px`,
            left: `${5 + i * 22}%`,
            top: `${20 + (i % 2) * 40}%`,
            background: i % 3 === 0
              ? 'radial-gradient(circle, rgba(59,130,246,0.6), transparent)'
              : i % 3 === 1
              ? 'radial-gradient(circle, rgba(139,92,246,0.6), transparent)'
              : 'radial-gradient(circle, rgba(6,182,212,0.6), transparent)',
          }}
          animate={{
            y: [-15, 15, -15],
            x: [-5, 5, -5],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 4 + i,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.5,
          }}
        />
      ))}

      {/* Top rainbow divider */}
      <div className="footer-rainbow-top h-1 w-full" />

      {/* Stats strip */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        className="border-b border-white/5"
      >
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              className="text-center group"
            >
              <div className={`text-3xl md:text-4xl font-black bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-1 group-hover:scale-110 transition-transform duration-300`}>
                {stat.value}
              </div>
              <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Main footer content */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        className="max-w-7xl mx-auto px-6 py-16"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">

          {/* Brand column */}
          <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-cyan-400 flex items-center justify-center shadow-xl shadow-blue-500/30 relative">
                <span className="text-white font-black text-base">ST</span>
                <motion.div
                  className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-400 opacity-50 blur-sm"
                  animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
              </div>
              <div>
                <div className="font-black text-2xl bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                  STSU
                </div>
                <div className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase">
                  University Portal
                </div>
              </div>
            </div>

            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              A premium, AI-powered technical support platform empowering students and faculty to track, manage, and resolve campus technology issues with unprecedented speed and intelligence.
            </p>

            {/* Contact */}
            <div className="space-y-3">
              {[
                { icon: Mail, text: 'support@stsu.university' },
                { icon: Phone, text: '+1 (800) STSU-HELP' },
                { icon: MapPin, text: 'University Campus, Tech Building' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center space-x-3 text-slate-400 text-sm hover:text-blue-400 transition-colors cursor-pointer group">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                    <Icon size={13} className="text-blue-400" />
                  </div>
                  <span>{text}</span>
                </div>
              ))}
            </div>

            {/* Newsletter */}
            <div className="space-y-3">
              <p className="text-white font-semibold text-sm">Stay Updated</p>
              <div className="flex space-x-2">
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:bg-white/10 transition-all"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2.5 rounded-xl font-bold text-white text-sm"
                  style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)' }}
                >
                  <ArrowRight size={16} />
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Links columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <motion.div key={category} variants={itemVariants} className="space-y-5">
              <h4 className="font-bold text-white text-sm uppercase tracking-widest">
                {category}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => {
                  const Icon = link.icon;
                  const content = (
                    <span className="flex items-center space-x-2 text-slate-400 text-sm hover:text-blue-400 transition-colors duration-200 group">
                      {Icon && <Icon size={13} className="opacity-60 group-hover:opacity-100 transition-opacity text-blue-500" />}
                      <span className="group-hover:translate-x-1 transition-transform duration-200 inline-block">
                        {link.label}
                      </span>
                      <ExternalLink size={10} className="opacity-0 group-hover:opacity-60 transition-opacity" />
                    </span>
                  );

                  return (
                    <li key={link.label}>
                      {link.to ? (
                        <Link to={link.to}>{content}</Link>
                      ) : (
                        <a href={link.href || '#'}>{content}</a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Bottom bar */}
      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        className="border-t border-white/5"
      >
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Copyright */}
          <div className="flex items-center space-x-2 text-slate-500 text-sm">
            <span>© 2026 STSU. Built with</span>
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              <Heart size={13} className="text-red-500 fill-red-500" />
            </motion.div>
            <span>for education.</span>
          </div>

          {/* Social icons */}
          <div className="flex items-center space-x-3">
            {socials.map(({ icon: Icon, href, label, color }) => (
              <motion.a
                key={label}
                href={href}
                aria-label={label}
                whileHover={{ scale: 1.2, y: -3 }}
                whileTap={{ scale: 0.9 }}
                className={`w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 ${color} hover:border-blue-500/40 hover:bg-white/10 transition-all duration-300`}
              >
                <Icon size={16} />
              </motion.a>
            ))}
          </div>

          {/* Badges */}
          <div className="flex items-center space-x-2">
            {[
              { text: '🔒 Secure', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
              { text: '⚡ Fast', bg: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
              { text: '🤖 AI-Powered', bg: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
            ].map(({ text, bg }) => (
              <span key={text} className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${bg}`}>
                {text}
              </span>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Scroll-to-top glow line at bottom */}
      <div className="footer-rainbow-bottom h-0.5 w-full" />
    </footer>
  );
};

export default Footer;

