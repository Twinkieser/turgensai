import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Globe, User as UserIcon } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';
import { useAuth } from '../hooks/useAuth';
import { useLoyalty } from '../hooks/useLoyalty';
import LoyaltyDashboard from './LoyaltyDashboard';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Navbar() {
  const { t, lang, setLang } = useTranslation();
  const { user, isAdmin, login, logout } = useAuth();
  const { profile } = useLoyalty();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoyaltyOpen, setIsLoyaltyOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleLang = () => {
    const langs: ('en' | 'ru' | 'kz')[] = ['kz', 'ru', 'en'];
    const nextIdx = (langs.indexOf(lang) + 1) % langs.length;
    setLang(langs[nextIdx]);
  };

  const navLinks = [
    { name: t('common.explore'), path: '/catalog' },
    { name: t('common.reviews'), path: '/#reviews' },
    { name: t('common.contact'), path: '/#contact' },
    ...(isAdmin ? [{ name: t('common.admin'), path: '/admin' }] : []),
  ];

  // Helper to handle hash links on the same page
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (path.startsWith('/#')) {
      const id = path.substring(2);
      if (location.pathname === '/') {
        e.preventDefault();
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          setIsOpen(false);
          // Update URL without reload
          window.history.pushState(null, '', `/#${id}`);
        }
      }
    }
  };

  return (
    <nav className={cn(
      "fixed top-0 left-0 w-full z-50 transition-all duration-500",
      scrolled || !isHome ? "bg-resort-cream shadow-md py-4" : "bg-transparent py-6"
    )}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <Link to="/" className={cn(
          "font-serif text-2xl font-bold tracking-tight transition-colors",
          scrolled || !isHome ? "text-resort-dark" : "text-white"
        )}>
          TURGENSAI
        </Link>
          
        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <Link 
              key={link.path} 
              to={link.path}
              onClick={(e) => handleLinkClick(e, link.path)}
              className={cn(
                "text-sm uppercase tracking-widest font-medium transition-colors hover:text-resort-gold",
                scrolled || !isHome ? "text-resort-dark" : "text-white/90"
              )}
            >
              {link.name}
            </Link>
          ))}
          
          <button 
            onClick={toggleLang}
            className={cn(
              "flex items-center space-x-2 text-sm font-medium uppercase tracking-widest transition-colors hover:text-resort-gold",
              scrolled || !isHome ? "text-resort-dark" : "text-white/90"
            )}
          >
            <Globe className="w-4 h-4" />
            <span>{lang}</span>
          </button>

          {user ? (
            <div className="flex items-center space-x-3.5">
              <button 
                onClick={() => setIsLoyaltyOpen(true)}
                className="flex items-center space-x-1 px-2.5 py-1 md:space-x-1.5 md:px-3.5 md:py-1.5 rounded-full border border-resort-gold bg-resort-gold/15 text-resort-gold hover:bg-resort-gold hover:text-white transition-all text-[11px] md:text-xs font-extrabold uppercase tracking-widest cursor-pointer shadow-sm"
              >
                <span>★</span>
                <span>{(profile?.points ?? 0).toLocaleString()} PTS</span>
              </button>
              <button 
                onClick={logout}
                className={cn(
                  "p-2 rounded-full border transition-all cursor-pointer",
                  scrolled || !isHome ? "border-resort-dark/20 text-resort-dark" : "border-white/20 text-white"
                )}
              >
                <UserIcon className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button 
              onClick={login}
              className={cn(
                "px-6 py-2 rounded-full border transition-all hover:bg-resort-gold hover:border-resort-gold hover:text-white",
                scrolled || !isHome ? "border-resort-dark text-resort-dark" : "border-white text-white"
              )}
            >
              Login
            </button>
          )}
        </div>

        {/* Mobile Toggle */}
        <button 
          className={cn("md:hidden p-2 rounded-lg", scrolled || !isHome ? "text-resort-dark bg-white/50" : "text-white bg-black/20")}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-resort-cream border-t border-resort-dark/10 p-6 flex flex-col space-y-4 md:hidden shadow-2xl"
          >
            {user && (
              <button 
                onClick={() => { setIsLoyaltyOpen(true); setIsOpen(false); }}
                className="flex items-center justify-between w-full bg-white border border-resort-gold/30 rounded-2xl px-5 py-4 text-resort-dark text-left shadow-sm cursor-pointer mb-2"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-resort-gold font-bold text-xl leading-none">★</span>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-resort-dark/40">My Loyalty Club</p>
                    <p className="text-sm font-bold text-resort-dark mt-0.5">{(profile?.points ?? 0).toLocaleString()} Points</p>
                  </div>
                </div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-resort-gold">View Perks ➔</span>
              </button>
            )}

            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path} 
                className="text-lg font-serif text-resort-dark py-2 border-b border-resort-dark/5"
                onClick={(e) => {
                  handleLinkClick(e, link.path);
                  if (!link.path.startsWith('/#') || location.pathname !== '/') {
                    setIsOpen(false);
                  }
                }}
              >
                {link.name}
              </Link>
            ))}
            <button onClick={toggleLang} className="flex items-center space-x-2 text-resort-dark py-2">
              <Globe className="w-5 h-5 text-resort-gold" />
              <span className="font-bold uppercase tracking-widest text-xs">{lang.toUpperCase()}</span>
            </button>
            {!user ? (
              <button onClick={() => { login(); setIsOpen(false); }} className="bg-resort-dark text-white py-4 rounded-xl font-bold uppercase tracking-widest text-xs">
                Login
              </button>
            ) : (
              <button onClick={() => { logout(); setIsOpen(false); }} className="text-red-600 text-left font-bold uppercase tracking-widest text-xs py-2">Logout</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <LoyaltyDashboard isOpen={isLoyaltyOpen} onClose={() => setIsLoyaltyOpen(false)} />
    </nav>
  );
}
