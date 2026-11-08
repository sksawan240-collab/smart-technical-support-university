import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Zap, Shield, BookOpen, Users, ChevronDown, Clock } from 'lucide-react';

const navItems = [
  { label: 'Features', icon: Zap, href: '#features' },
  { label: 'Timeline', icon: Clock, href: '#timeline' },
  { label: 'About', icon: BookOpen, href: '#about' },
  { label: 'Community', icon: Users, href: '#community' },
  { label: 'Security', icon: Shield, href: '#security' },
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeItem, setActiveItem] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  return (
    <>
      {/* Floating particles behind nav */}
      <div className="fixed top-0 left-0 w-full h-20 overflow-hidden pointer-events-none z-40">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${Math.random() * 6 + 3}px`,
              height: `${Math.random() * 6 + 3}px`,
              left: `${10 + i * 15}%`,
              top: `${Math.random() * 80}%`,
              background: i % 3 === 0
                ? 'rgba(59, 130, 246, 0.6)'
                : i % 3 === 1
                ? 'rgba(139, 92, 246, 0.6)'
                : 'rgba(6, 182, 212, 0.6)',
            }}
            animate={{
              y: [-8, 8, -8],
              opacity: [0.3, 0.8, 0.3],
              scale: [1, 1.4, 1],
            }}
            transition={{
              duration: 2.5 + i * 0.4,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.3,
            }}
          />
        ))}
      </div>

      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl shadow-[0_8px_32px_rgba(59,130,246,0.15)] border-b border-blue-100/50 dark:border-blue-900/30'
            : 'bg-transparent'
        }`}
      >
        {/* Rainbow shimmer top border */}
        <div className="absolute top-0 left-0 w-full h-[2px] header-rainbow-border" />

        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <motion.div
              className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 400, damping: 10 }}
            >
              <span className="text-white font-black text-sm">ST</span>
              {/* Glow ring */}
              <motion.div
                className="absolute inset-0 rounded-xl bg-gradient-to-br from-blue-400 to-purple-400 opacity-0 group-hover:opacity-60 blur-md"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>

            <div className="flex flex-col leading-none">
              <motion.span
                className="font-black text-xl tracking-tight bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-500 bg-clip-text text-transparent"
                whileHover={{ letterSpacing: '0.05em' }}
                transition={{ duration: 0.3 }}
              >
                STSU
              </motion.span>
              <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500 tracking-widest uppercase">
                University Portal
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.a
                  key={item.label}
                  href={item.href}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  onHoverStart={() => setActiveItem(item.label)}
                  onHoverEnd={() => setActiveItem(null)}
                  className="relative px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 rounded-lg group"
                >
                  <span className="flex items-center space-x-1.5">
                    <Icon size={15} className="opacity-70 group-hover:opacity-100 transition-opacity" />
                    <span>{item.label}</span>
                  </span>
                  {/* Underline slide */}
                  <motion.div
                    className="absolute bottom-0 left-1/2 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                    initial={{ width: 0, x: '-50%' }}
                    animate={activeItem === item.label ? { width: '70%' } : { width: 0 }}
                    transition={{ duration: 0.2 }}
                  />
                  {/* Hover bg */}
                  {activeItem === item.label && (
                    <motion.div
                      layoutId="navHover"
                      className="absolute inset-0 bg-blue-50 dark:bg-blue-900/20 rounded-lg -z-10"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    />
                  )}
                </motion.a>
              );
            })}
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Link
                to="/login"
                className="px-5 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-700 rounded-full hover:border-blue-400 transition-all duration-300 hover:shadow-md"
              >
                Sign In
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
            >
              <Link
                to="/register"
                className="relative overflow-hidden px-6 py-2.5 rounded-full text-sm font-bold text-white shadow-lg shadow-blue-500/30 group"
                style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6, #06B6D4)' }}
              >
                {/* Shimmer */}
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <span className="relative">Get Started →</span>
              </Link>
            </motion.div>
          </div>

          {/* Mobile hamburger */}
          <motion.button
            className="md:hidden relative p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            onClick={() => setMobileOpen(!mobileOpen)}
            whileTap={{ scale: 0.9 }}
          >
            <AnimatePresence mode="wait">
              {mobileOpen ? (
                <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <X size={22} />
                </motion.div>
              ) : (
                <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                  <Menu size={22} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className="md:hidden overflow-hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-blue-100 dark:border-blue-900/30"
            >
              <div className="px-6 py-6 space-y-4">
                {navItems.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.a
                      key={item.label}
                      href={item.href}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: i * 0.07 }}
                      className="flex items-center space-x-3 p-3 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 text-slate-700 dark:text-slate-300 font-semibold transition-colors"
                      onClick={() => setMobileOpen(false)}
                    >
                      <Icon size={18} className="text-blue-500" />
                      <span>{item.label}</span>
                    </motion.a>
                  );
                })}
                <div className="pt-4 flex flex-col space-y-3 border-t border-slate-200 dark:border-slate-700">
                  <Link to="/login" className="text-center py-2.5 border border-slate-200 dark:border-slate-700 rounded-full font-bold text-slate-700 dark:text-slate-200">
                    Sign In
                  </Link>
                  <Link to="/register" className="text-center py-2.5 rounded-full font-bold text-white" style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)' }}>
                    Get Started
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
};

export default Header;

