'use client';

import { Orbit } from 'lucide-react';

interface FooterProps {
  onNavigate: (id: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative border-t border-white/10 bg-[#02040e] py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
            <Orbit className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-sm font-semibold tracking-[0.26em] text-white">
              COSMOS
            </p>
            <p className="text-xs text-slate-400">
              Interactive 3D Universe Experience
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-xs tracking-[0.16em] text-slate-400 uppercase">
          <button
            type="button"
            onClick={() => onNavigate('hero')}
            className="transition-colors hover:text-cyan-300"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => onNavigate('solar-system')}
            className="transition-colors hover:text-cyan-300"
          >
            Solar System
          </button>
          <button
            type="button"
            onClick={() => onNavigate('galaxies')}
            className="transition-colors hover:text-cyan-300"
          >
            Deep Space
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Powered by Three.js · React Three Fiber · WebGL
        </p>
      </div>
    </footer>
  );
}
