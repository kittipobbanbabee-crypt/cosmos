'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { GALAXY_PHENOMENA } from '@/data/galaxies';
import { GalaxyPhenomenonId } from '@/types/cosmos';

const GalaxyScene = dynamic(
  () => import('@/three/scenes/GalaxyScene').then((m) => m.GalaxyScene),
  { ssr: false }
);

interface GalaxySectionProps {
  isMobile: boolean;
  webGLSupported: boolean;
  onPlaySelectSound: () => void;
}

export function GalaxySection({
  isMobile,
  webGLSupported,
  onPlaySelectSound,
}: GalaxySectionProps) {
  const [activeId, setActiveId] = useState<GalaxyPhenomenonId>('black-hole');
  const active = GALAXY_PHENOMENA.find((g) => g.id === activeId) ?? GALAXY_PHENOMENA[0];

  const handleSelect = (id: GalaxyPhenomenonId) => {
    setActiveId(id);
    onPlaySelectSound();
  };

  return (
    <section
      id="galaxies"
      className="relative overflow-hidden bg-[#020512] px-4 py-24 sm:px-6 lg:px-8"
    >
      {/* Subtle deep nebula ambient wash */}
      <div
        className="pointer-events-none absolute top-1/3 left-1/4 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-20 blur-[140px] transition-colors duration-700"
        style={{ backgroundColor: active.accentColor }}
      />
      <div
        className="pointer-events-none absolute right-1/4 bottom-1/4 h-[420px] w-[420px] rounded-full opacity-15 blur-[130px] transition-colors duration-700"
        style={{ backgroundColor: active.secondaryColor }}
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="mb-12 max-w-2xl"
        >
          <p className="font-display text-[11px] font-semibold tracking-[0.34em] text-cyan-300/90 uppercase">
            02 — Beyond The Solar System
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-[0.14em] text-white sm:text-5xl">
            GALAXY EXPLORATION
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            เดินทางข้ามปีแสงเพื่อสำรวจปรากฏการณ์สุดยิ่งใหญ่ในจักรวาล ทั้งหลุมดำ เนบิวลา กาแล็กซี และโครงข่ายอวกาศลึกในรูปแบบ 3D แบบโต้ตอบได้
          </p>
        </motion.div>

        {/* Main Interactive Split Stage */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive 3D Viewport */}
          <div className="relative h-[420px] overflow-hidden rounded-3xl border border-white/15 bg-[#02040f] shadow-[0_24px_60px_rgba(0,0,0,0.6)] sm:h-[520px] lg:col-span-7">
            {webGLSupported ? (
              <GalaxyScene activeId={activeId} isMobile={isMobile} />
            ) : (
              <div
                className="flex h-full items-center justify-center p-8 text-center"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${active.accentColor}33 0%, #020512 75%)`,
                }}
              >
                <p className="font-display text-lg text-white">{active.name}</p>
              </div>
            )}

            <div className="pointer-events-none absolute bottom-4 left-4 rounded-xl border border-white/10 bg-[#020512]/65 px-3 py-1.5 text-[10px] tracking-[0.2em] text-slate-300 uppercase backdrop-blur-md">
              Drag to orbit · Scroll to zoom
            </div>
          </div>

          {/* Info Glassmorphism Card */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="glass-panel flex h-full flex-col justify-between rounded-3xl p-6 sm:p-7"
              >
                <div>
                  <span
                    className="inline-block text-[10px] font-semibold tracking-[0.26em] uppercase"
                    style={{ color: active.accentColor }}
                  >
                    {active.category}
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-bold tracking-[0.08em] text-white sm:text-3xl">
                    {active.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">{active.thaiName}</p>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300/95">
                    {active.description}
                  </p>

                  {/* Metrics */}
                  <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                      <p className="text-[10px] tracking-wider text-slate-400 uppercase">Distance</p>
                      <p className="mt-1 text-xs font-semibold text-white">{active.distance}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                      <p className="text-[10px] tracking-wider text-slate-400 uppercase">Scale</p>
                      <p className="mt-1 text-xs font-semibold text-white">{active.scale}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                      <p className="text-[10px] tracking-wider text-slate-400 uppercase">Age</p>
                      <p className="mt-1 text-xs font-semibold text-white">{active.age}</p>
                    </div>
                  </div>
                </div>

                {/* Thai Highlights */}
                <div className="mt-6 border-t border-white/10 pt-5">
                  <h4 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-cyan-300 uppercase">
                    <Sparkles className="h-3.5 w-3.5" />
                    ไฮไลต์สำคัญ
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {active.highlights.map((h, i) => (
                      <li key={i} className="text-xs leading-relaxed text-slate-200/90">
                        • {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* 6 Phenomenon Selector Grid */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GALAXY_PHENOMENA.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                id={`select-galaxy-${item.id}`}
                onClick={() => handleSelect(item.id)}
                className={`group rounded-2xl border p-4 text-left transition-all duration-300 ${
                  isActive
                    ? 'border-cyan-400/55 bg-white/[0.08] shadow-[0_0_28px_rgba(56,189,248,0.16)]'
                    : 'border-white/10 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.055]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: item.accentColor,
                      boxShadow: isActive ? `0 0 12px ${item.accentColor}` : 'none',
                    }}
                  />
                  <span className="text-[10px] tracking-[0.2em] text-slate-400 uppercase">
                    {item.category}
                  </span>
                </div>
                <h4 className="font-display mt-3 text-sm font-semibold tracking-[0.08em] text-white transition-colors group-hover:text-cyan-200">
                  {item.name}
                </h4>
                <p className="mt-1 text-xs text-slate-400">{item.thaiName}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
