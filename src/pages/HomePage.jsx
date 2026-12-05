import { useCallback, useEffect, useState } from 'react';
import Hero from '../hero/Hero';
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
  onSceneReady,
  webglSupported,
  particleScale,
  reducedMotion,
  onCanvasActiveChange,
}) {
  const [visibleMap, setVisibleMap] = useState({});

  const anyActive = Object.values(visibleMap).some(Boolean);
  useEffect(() => {
    onCanvasActiveChange?.(anyActive);
  }, [anyActive, onCanvasActiveChange]);

  const handleVisibilityChange = useCallback((key, visible) => {
    setVisibleMap((prev) => {
      if (prev[key] === visible) return prev;
      return { ...prev, [key]: visible };
    });
  }, []);

  return (
    <main id="main-content" data-active-views={Object.keys(visibleMap).filter((k) => visibleMap[k]).join(',')}>
      <Hero play={appReady} onReady={onSceneReady} />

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
        reducedMotion={reducedMotion}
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
