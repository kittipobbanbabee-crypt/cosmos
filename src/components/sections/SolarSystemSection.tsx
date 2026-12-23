'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { SOLAR_SYSTEM_BODIES } from '@/data/planets';
import { CelestialBody } from '@/types/cosmos';
import { PlanetInfoPanel } from '@/components/ui/PlanetInfoPanel';

const SolarSystemScene = dynamic(
  () => import('@/three/scenes/SolarSystemScene').then((m) => m.SolarSystemScene),
  { ssr: false }
);

interface SolarSystemSectionProps {
  isMobile: boolean;
  webGLSupported: boolean;
  onPlaySelectSound: () => void;
}

const SPEEDS = [0.5, 1, 2.5];

export function SolarSystemSection({
  isMobile,
  webGLSupported,
  onPlaySelectSound,
}: SolarSystemSectionProps) {
  const [selectedBody, setSelectedBody] = useState<CelestialBody | null>(null);
  const [orbitPaused, setOrbitPaused] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(1);
  const [resetSignal, setResetSignal] = useState(0);

  const handleSelectBody = (body: CelestialBody | null) => {
    setSelectedBody(body);
    if (body) onPlaySelectSound();
  };

  const handleResetView = () => {
    setSelectedBody(null);
    setResetSignal((n) => n + 1);
  };

  return (
    <section
      id="solar-system"
      className="relative flex min-h-screen w-full flex-col bg-[#02040f]"
    >
      {/* Top Section Header Overlay */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65 }}
        className="pointer-events-none absolute top-20 left-0 z-20 px-4 sm:left-6 sm:px-0 lg:left-10"
      >
        <p className="font-display text-[10px] font-semibold tracking-[0.34em] text-cyan-300/90 uppercase sm:text-[11px]">
          01 — Interactive Simulation
        </p>
        <h2 className="font-display mt-1.5 text-2xl font-bold tracking-[0.14em] text-white sm:text-4xl">
          SOLAR SYSTEM
        </h2>
        <p className="mt-1.5 max-w-md text-xs text-slate-300/85 sm:text-sm">
          คลิกที่ดาวเคราะห์หรือเลือกจากแถบด้านล่างเพื่อสำรวจข้อมูล · ลากเพื่อหมุนและซูมกล้องได้อิสระ
        </p>
      </motion.div>

      {/* Main 3D Viewport */}
      <div className="relative h-screen w-full overflow-hidden">
        {webGLSupported ? (
          <SolarSystemScene
            selectedBody={selectedBody}
            onSelectBody={handleSelectBody}
            orbitPaused={orbitPaused}
            speedMultiplier={SPEEDS[speedIndex]}
            resetSignal={resetSignal}
            isMobile={isMobile}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[#030718] p-8 text-center">
            <div className="glass-panel max-w-lg rounded-3xl p-8">
              <h3 className="font-display text-lg text-white">Interactive Planet Directory</h3>
              <p className="mt-2 text-sm text-slate-300">
                WebGL is unavailable on this device. Select any planet below to inspect its orbital profile and Thai facts.
              </p>
            </div>
          </div>
        )}

        {/* Planet Info Glassmorphism Panel */}
        <PlanetInfoPanel
          body={selectedBody}
          onClose={() => setSelectedBody(null)}
          webGLSupported={webGLSupported}
        />

        {/* Bottom Glass Controls & Planet Dock */}
        <div className="absolute right-4 bottom-4 left-4 z-20 mx-auto flex max-w-6xl flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          {/* Planet Selector Bar */}
          <div className="glass-panel flex items-center gap-1.5 overflow-x-auto rounded-2xl px-2.5 py-2">
            {SOLAR_SYSTEM_BODIES.map((body) => {
              const active = selectedBody?.id === body.id;
              return (
                <button
                  key={body.id}
                  type="button"
                  id={`select-planet-${body.id}`}
                  onClick={() => handleSelectBody(body)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium tracking-wider transition-all ${
                    active
                      ? 'bg-cyan-500/25 text-white ring-1 ring-cyan-400/60'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: body.color,
                      boxShadow: active ? `0 0 10px ${body.color}` : 'none',
                    }}
                  />
                  {body.name}
                </button>
              );
            })}
          </div>

          {/* Playback & Camera Controls */}
          <div className="glass-panel flex shrink-0 items-center justify-center gap-1.5 rounded-2xl p-1.5">
            <button
              type="button"
              id="toggle-orbit-pause"
              onClick={() => setOrbitPaused((p) => !p)}
              className="flex h-8 items-center gap-1.5 rounded-xl px-3 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10"
              aria-label={orbitPaused ? 'Resume orbits' : 'Pause orbits'}
            >
              {orbitPaused ? (
                <Play className="h-3.5 w-3.5 text-cyan-300" />
              ) : (
                <Pause className="h-3.5 w-3.5 text-cyan-300" />
              )}
              <span>{orbitPaused ? 'Resume' : 'Pause'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSpeedIndex((i) => (i + 1) % SPEEDS.length)}
              className="font-display flex h-8 items-center rounded-xl px-3 text-[11px] font-semibold text-cyan-300 transition-colors hover:bg-white/10"
              aria-label="Change orbital speed"
            >
              {SPEEDS[speedIndex]}x
            </button>

            <button
              type="button"
              id="reset-solar-camera"
              onClick={handleResetView}
              className="flex h-8 items-center gap-1.5 rounded-xl px-3 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/10"
              aria-label="Reset camera view"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-300" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
