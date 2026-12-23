'use client';

import { useEffect, useState } from 'react';
import { Menu, Orbit, Volume2, VolumeX, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'hero', label: 'Overview' },
  { id: 'solar-system', label: 'Solar System' },
  { id: 'galaxies', label: 'Deep Space' },
];

export function Navbar({ soundEnabled, onToggleSound, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (id: string) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-3' : 'py-5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div
          className={`flex w-full items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-300 sm:px-6 ${
            scrolled
              ? 'glass-panel border-white/15'
              : 'border border-transparent bg-transparent'
          }`}
        >
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleLink('hero')}
            className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-85"
            aria-label="COSMOS Home"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/10 text-cyan-300 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
              <Orbit className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display block text-sm font-bold tracking-[0.28em] text-white sm:text-base">
                COSMOS
              </span>
              <span className="hidden text-[9px] tracking-[0.24em] text-cyan-300/75 uppercase sm:block">
                3D Universe
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.id)}
                className="rounded-xl px-4 py-2 text-xs font-medium tracking-[0.16em] text-slate-300 uppercase transition-colors hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="sound-toggle-btn"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute ambient space audio' : 'Unmute ambient space audio'}
              className={`glass-button flex h-9 items-center gap-2 rounded-xl px-3 text-xs font-medium tracking-wider ${
                soundEnabled ? 'border-cyan-400/50 text-cyan-200' : 'text-slate-300'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-cyan-300" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'AUDIO ON' : 'AUDIO OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="glass-button flex h-9 w-9 items-center justify-center rounded-xl text-slate-200 md:hidden"
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="mx-4 mt-2 md:hidden"
          >
            <div className="glass-panel flex flex-col gap-1 rounded-2xl p-3">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  className="rounded-xl px-4 py-3 text-left text-xs font-medium tracking-[0.2em] text-slate-200 uppercase transition-colors hover:bg-white/10 hover:text-cyan-300"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
