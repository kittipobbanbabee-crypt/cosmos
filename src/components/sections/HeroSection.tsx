'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import gsap from 'gsap';
import { ArrowDown, Compass, Rocket } from 'lucide-react';

const HeroScene = dynamic(
  () => import('@/three/scenes/HeroScene').then((m) => m.HeroScene),
  { ssr: false }
);

interface HeroSectionProps {
  isMobile: boolean;
  webGLSupported: boolean;
  onStartExploring: () => void;
  onDiscoverMore: () => void;
}

export function HeroSection({
  isMobile,
  webGLSupported,
  onStartExploring,
  onDiscoverMore,
}: HeroSectionProps) {
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!textRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
        ease: 'power3.out',
        delay: 0.35,
      });
    }, textRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#020512]"
    >
      {/* Full-viewport 3D Space Scene */}
      <div className="absolute inset-0 z-0">
        {webGLSupported ? (
          <HeroScene isMobile={isMobile} />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_50%_50%,#1e3a8a_0%,#090e2b_42%,#020512_85%)]" />
        )}
      </div>

      {/* Subtle vignette for crystal-clear typography legibility */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(2,5,18,0.12)_0%,rgba(2,5,18,0.68)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-40 bg-gradient-to-t from-[#020512] to-transparent" />

      {/* Center Overlay Content */}
      <div
        ref={textRef}
        className="relative z-20 mx-auto flex max-w-4xl flex-col items-center px-6 text-center"
      >
        <p className="hero-stagger font-display mb-4 text-[11px] font-medium tracking-[0.42em] text-cyan-300/90 uppercase sm:text-xs">
          Interactive 3D WebGL Expedition
        </p>

        <h1 className="hero-stagger font-display text-4xl leading-[1.1] font-bold tracking-[0.14em] text-white drop-shadow-[0_4px_28px_rgba(56,189,248,0.35)] sm:text-6xl lg:text-7xl">
          EXPLORE THE
          <br />
          UNIVERSE
        </h1>

        <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-slate-200/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-lg">
          Discover the infinite beauty of the cosmos.
        </p>

        <div className="hero-stagger mt-10 flex flex-col items-center gap-4 sm:flex-row">
          <button
            type="button"
            id="btn-start-exploring"
            onClick={onStartExploring}
            className="glow-cta flex min-w-[210px] items-center justify-center gap-2.5 rounded-2xl px-7 py-3.5 text-xs font-semibold tracking-[0.2em] text-white uppercase"
          >
            <Rocket className="h-4 w-4" />
            START EXPLORING
          </button>

          <button
            type="button"
            id="btn-discover-more"
            onClick={onDiscoverMore}
            className="glass-button flex min-w-[210px] items-center justify-center gap-2.5 rounded-2xl px-7 py-3.5 text-xs font-semibold tracking-[0.2em] text-slate-100 uppercase"
          >
            <Compass className="h-4 w-4 text-cyan-300" />
            DISCOVER MORE
          </button>
        </div>
      </div>

      {/* Scroll Indicator */}
      <button
        type="button"
        onClick={onStartExploring}
        aria-label="Scroll to Solar System"
        className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-2 text-slate-300/75 transition-colors hover:text-cyan-300"
      >
        <span className="text-[10px] tracking-[0.28em] uppercase">Scroll</span>
        <ArrowDown className="h-4 w-4 animate-bounce" />
      </button>
    </section>
  );
}
