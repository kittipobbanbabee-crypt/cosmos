'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Globe, Orbit, Ruler, Sparkles, Thermometer, X } from 'lucide-react';
import { CelestialBody } from '@/types/cosmos';

import { PlanetPreviewScene } from '@/three/scenes/PlanetPreviewScene';

interface PlanetInfoPanelProps {
  body: CelestialBody | null;
  onClose: () => void;
  webGLSupported: boolean;
}

export function PlanetInfoPanel({ body, onClose, webGLSupported }: PlanetInfoPanelProps) {
  return (
    <AnimatePresence>
      {body && (
        <motion.aside
          key={body.id}
          initial={{ opacity: 0, x: 48, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 48, scale: 0.98 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel absolute top-20 right-4 bottom-24 z-30 flex w-[calc(100%-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl sm:top-24 sm:right-6 sm:bottom-24"
          aria-label={`${body.name} information panel`}
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-white/10 px-5 pt-5 pb-3">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.26em] text-cyan-300/90 uppercase">
                {body.type.replace('-', ' ')}
              </p>
              <h3 className="font-display mt-0.5 text-2xl font-bold tracking-[0.1em] text-white">
                {body.name}
              </h3>
              <p className="text-sm text-slate-300">{body.thaiName}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close planet info panel"
              className="glass-button flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {/* 3D Interactive Mini Model */}
            <div className="relative mb-4 h-44 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#030718]">
              <div
                className="pointer-events-none absolute inset-0 opacity-30"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${body.color}55 0%, transparent 70%)`,
                }}
              />
              {webGLSupported ? (
                <PlanetPreviewScene body={body} />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <div
                    className="h-24 w-24 rounded-full shadow-2xl"
                    style={{
                      background: `radial-gradient(circle at 35% 35%, #ffffff, ${body.color} 55%, #020617 100%)`,
                    }}
                  />
                </div>
              )}
              <span className="pointer-events-none absolute bottom-2 left-3 text-[10px] tracking-[0.18em] text-slate-400 uppercase">
                Drag to rotate 3D model
              </span>
            </div>

            <p className="text-xs font-medium text-cyan-200/90">{body.tagline}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{body.description}</p>

            {/* Key Astronomical Metrics */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                <div className="flex items-center gap-1.5 text-[10px] tracking-wider text-slate-400 uppercase">
                  <Ruler className="h-3.5 w-3.5 text-cyan-400" />
                  Distance
                </div>
                <p className="mt-1 text-xs font-semibold text-white">{body.stats.distanceFromSun}</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                <div className="flex items-center gap-1.5 text-[10px] tracking-wider text-slate-400 uppercase">
                  <Globe className="h-3.5 w-3.5 text-blue-400" />
                  Diameter
                </div>
                <p className="mt-1 text-xs font-semibold text-white">{body.stats.diameter}</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                <div className="flex items-center gap-1.5 text-[10px] tracking-wider text-slate-400 uppercase">
                  <Thermometer className="h-3.5 w-3.5 text-amber-400" />
                  Temperature
                </div>
                <p className="mt-1 text-xs font-semibold text-white">{body.stats.temperature}</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                <div className="flex items-center gap-1.5 text-[10px] tracking-wider text-slate-400 uppercase">
                  <Orbit className="h-3.5 w-3.5 text-purple-400" />
                  Orbital Period
                </div>
                <p className="mt-1 text-xs font-semibold text-white">{body.stats.orbitalPeriod}</p>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Clock className="h-3.5 w-3.5 text-cyan-300" />
                Day Length
              </span>
              <span className="font-medium text-white">{body.stats.rotationPeriod}</span>
            </div>

            {/* Thai Interesting Facts */}
            <div className="mt-5">
              <h4 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                ข้อมูลที่น่าสนใจ
              </h4>
              <ul className="mt-2.5 space-y-2">
                {body.facts.map((fact, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2.5 text-xs leading-relaxed text-slate-200"
                  >
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
