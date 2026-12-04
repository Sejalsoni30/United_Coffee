import { useCallback, useState } from 'react';
import { HeroSection } from '../components/sections/HeroSection';
import { ArtOfCoffeeSection } from '../components/sections/ArtOfCoffeeSection';
import { PerfectCupSection } from '../components/sections/PerfectCupSection';
import { OriginsSection } from '../components/sections/OriginsSection';
import { CollectionSection } from '../components/sections/CollectionSection';
import { GallerySection } from '../components/sections/GallerySection';
import { StorySection } from '../components/sections/StorySection';
import { TestimonialsSection } from '../components/sections/TestimonialsSection';
import { ContactSection } from '../components/sections/ContactSection';

export function HomePage({
  appReady,
  webglSupported,
  particleScale,
  reducedMotion,
  onCanvasActiveChange,
}) {
  const [visibleMap, setVisibleMap] = useState({ hero: true });

  const handleVisibilityChange = useCallback(
    (key, visible) => {
      setVisibleMap((prev) => {
        if (prev[key] === visible) return prev;
        const next = { ...prev, [key]: visible };
        const anyActive = Object.values(next).some(Boolean);
        onCanvasActiveChange?.(anyActive);
        return next;
      });
    },
    [onCanvasActiveChange]
  );

  const scrollTo = (selector) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main id="main-content" data-active-views={Object.keys(visibleMap).filter((k) => visibleMap[k]).join(',')}>
      <HeroSection
        appReady={appReady}
        webglSupported={webglSupported}
        particleScale={particleScale}
        reducedMotion={reducedMotion}
        onExploreProcess={() => scrollTo('#process')}
        onDiscoverCoffee={() => scrollTo('#origins')}
        onVisibilityChange={handleVisibilityChange}
      />

      <ArtOfCoffeeSection
        webglSupported={webglSupported}
        particleScale={particleScale}
        reducedMotion={reducedMotion}
        onVisibilityChange={handleVisibilityChange}
      />

      <PerfectCupSection
        webglSupported={webglSupported}
        reducedMotion={reducedMotion}
        onVisibilityChange={handleVisibilityChange}
      />

      <OriginsSection
        webglSupported={webglSupported}
        onVisibilityChange={handleVisibilityChange}
      />

      <CollectionSection />

      <GallerySection />

      <StorySection />

      <TestimonialsSection />

      <ContactSection />
    </main>
  );
}
