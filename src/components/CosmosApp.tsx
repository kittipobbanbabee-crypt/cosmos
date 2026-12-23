'use client';

import { useCallback, useState } from 'react';
import { spaceAudio } from '@/lib/audio';
import { useIsMobile } from '@/hooks/useIsMobile';
import { useWebGLSupport } from '@/hooks/useWebGLSupport';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { Navbar } from '@/components/navigation/Navbar';
import { HeroSection } from '@/components/sections/HeroSection';
import { SolarSystemSection } from '@/components/sections/SolarSystemSection';
import { GalaxySection } from '@/components/sections/GalaxySection';
import { Footer } from '@/components/layout/Footer';

export function CosmosApp() {
  const isMobile = useIsMobile();
  const webGLSupported = useWebGLSupport();
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [, setLoaded] = useState(false);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => spaceAudio.toggle(!prev));
  }, []);

  const handlePlaySelectSound = useCallback(() => {
    spaceAudio.playSelectChime();
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[#020512] text-slate-50">
      <LoadingScreen onComplete={() => setLoaded(true)} />

      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onNavigate={handleNavigate}
      />

      <HeroSection
        isMobile={isMobile}
        webGLSupported={webGLSupported}
        onStartExploring={() => handleNavigate('solar-system')}
        onDiscoverMore={() => handleNavigate('galaxies')}
      />

      <SolarSystemSection
        isMobile={isMobile}
        webGLSupported={webGLSupported}
        onPlaySelectSound={handlePlaySelectSound}
      />

      <GalaxySection
        isMobile={isMobile}
        webGLSupported={webGLSupported}
        onPlaySelectSound={handlePlaySelectSound}
      />

      <Footer onNavigate={handleNavigate} />
    </main>
  );
}
