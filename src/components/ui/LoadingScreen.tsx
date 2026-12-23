'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const duration = 1150;
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 260);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cosmos-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#020512]"
        >
          {/* Ambient radial aura */}
          <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-cyan-500/10 blur-[100px]" />

          {/* Orbital loader rings */}
          <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 3.2, ease: 'linear' }}
              className="absolute inset-0 rounded-full border border-cyan-400/35 border-t-cyan-300"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 2.1, ease: 'linear' }}
              className="absolute inset-3 rounded-full border border-violet-400/35 border-r-violet-300"
            />
            <div className="h-3.5 w-3.5 rounded-full bg-white shadow-[0_0_20px_rgba(56,189,248,0.95)]" />
          </div>

          <h2 className="font-display text-xl font-semibold tracking-[0.42em] text-white">
            COSMOS
          </h2>
          <p className="mt-2 text-xs tracking-[0.28em] text-cyan-300/75 uppercase">
            Initializing 3D Universe
          </p>

          <div className="mt-7 h-[2px] w-56 overflow-hidden rounded-full bg-slate-800/80">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="font-display mt-3 text-[11px] tracking-[0.2em] text-slate-400">
            {progress}%
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
