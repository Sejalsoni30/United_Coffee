import { useEffect, useState } from 'react';

export function useDeviceTier() {
  const [tier, setTier] = useState(() => {
    if (typeof window === 'undefined') {
      return { isMobile: false, dpr: [1, 2], particleScale: 1, enablePost: true };
    }
    const isMobile = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency || 4;
    const lowSpec = isMobile || cores <= 4;
    return {
      isMobile,
      dpr: isMobile ? [1, 1.35] : [1, 1.85],
      particleScale: isMobile ? 0.45 : lowSpec ? 0.7 : 1,
      enablePost: !isMobile && cores >= 4,
    };
  });

  useEffect(() => {
    const update = () => {
      const isMobile = window.innerWidth < 768;
      const cores = navigator.hardwareConcurrency || 4;
      const lowSpec = isMobile || cores <= 4;
      setTier({
        isMobile,
        dpr: isMobile ? [1, 1.35] : [1, 1.85],
        particleScale: isMobile ? 0.45 : lowSpec ? 0.7 : 1,
        enablePost: !isMobile && cores >= 4,
      });
    };
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  return tier;
}
