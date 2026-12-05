import { useCallback, useEffect, useRef, useState } from 'react';
import { View, PerspectiveCamera } from '@react-three/drei';
import { Globe2, MapPin } from 'lucide-react';
import { ORIGINS } from '../../data/content';
import { StudioLighting } from '../canvas/StudioLighting';
import { OriginsGlobeModel } from '../canvas/models/OriginsGlobeModel';
import { LiveAnnouncement } from '../ui/LiveAnnouncement';
import { useRovingTabList } from '../../hooks/useRovingTabList';

export function OriginsSection({
  webglSupported = true,
  reducedMotion = false,
  onVisibilityChange,
}) {
  const sectionRef = useRef(null);
  const viewRef = useRef(null);
  const [activeId, setActiveId] = useState(ORIGINS.countries[0].id);
  const [isVisible, setIsVisible] = useState(false);

  const activeOrigin =
    ORIGINS.countries.find((c) => c.id === activeId) || ORIGINS.countries[0];

  const getCountryKey = useCallback((country) => country.id, []);
  const handleSelectCountry = useCallback((country) => {
    setActiveId(country.id);
  }, []);
  const { registerTabRef, handleTabKeyDown } = useRovingTabList({
    items: ORIGINS.countries,
    getKey: getCountryKey,
    onSelect: handleSelectCountry,
  });

  const originAnnouncement = `Selected origin: ${activeOrigin.name}, ${activeOrigin.region}. Altitude: ${activeOrigin.altitude}. Process: ${activeOrigin.process}.`;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        onVisibilityChange?.('origins', entry.isIntersecting);
      },
      { rootMargin: '40px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [onVisibilityChange]);

  return (
    <section
      id="origins"
      ref={sectionRef}
      aria-label={ORIGINS.heading}
      className="relative border-t border-crema/10 bg-roast/30 px-4 py-24 sm:px-6 lg:px-10"
    >
      <LiveAnnouncement id="origins-live-status" message={originAnnouncement} />
      <div className="relative z-30 mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
            {ORIGINS.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold text-cream sm:text-5xl lg:text-6xl">
            {ORIGINS.heading}
          </h2>
          <p className="mt-4 text-sm text-cream/75 sm:text-base">
            {ORIGINS.subtitle}
          </p>
        </div>

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-12">
          {/* Interactive 3D Globe */}
          <div className="lg:col-span-6">
            <div
              ref={viewRef}
              className="relative mx-auto aspect-square w-full max-w-[300px] rounded-full border border-crema/15 bg-gradient-to-b from-roast/60 to-espresso shadow-glass sm:max-w-[380px] lg:max-w-[440px]"
            >
              {webglSupported ? (
                isVisible && (
                  <View track={viewRef} className="pointer-events-auto h-full w-full">
                    <PerspectiveCamera makeDefault position={[0, 0.2, 5.05]} fov={36} />
                    <StudioLighting intensity={1.15} />
                    <OriginsGlobeModel
                      countries={ORIGINS.countries}
                      activeId={activeId}
                      reducedMotion={reducedMotion}
                      onSelect={setActiveId}
                    />
                  </View>
                )
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <Globe2 className="h-16 w-16 text-crema/70" />
                  <p className="mt-4 font-display text-2xl text-cream">
                    {activeOrigin.name}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-editorial text-crema">
                    {activeOrigin.region}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Country Selector + Origin Details */}
          <div className="lg:col-span-6">
            <div
              role="tablist"
              aria-label="Coffee growing countries"
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
            >
              {ORIGINS.countries.map((country, idx) => {
                const isActive = country.id === activeId;
                return (
                  <button
                    key={country.id}
                    ref={(el) => registerTabRef(country.id, el)}
                    id={`origin-tab-${country.id}`}
                    type="button"
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isActive}
                    aria-controls="origin-details-panel"
                    onClick={() => setActiveId(country.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`touch-target flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold uppercase tracking-editorial ${
                      reducedMotion ? '' : 'transition'
                    } ${
                      isActive
                        ? 'border-crema bg-crema !text-espresso shadow-glow'
                        : 'border-crema/20 bg-espresso/75 !text-cream hover:border-crema/50'
                    }`}
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{country.name}</span>
                  </button>
                );
              })}
            </div>

            <div
              id="origin-details-panel"
              role="tabpanel"
              aria-labelledby={`origin-tab-${activeOrigin.id}`}
              className="glass-panel mt-6 rounded-3xl p-6 shadow-glass sm:p-8"
            >
              <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
                {activeOrigin.region}
              </p>
              <h3 className="mt-2 font-display text-4xl font-semibold text-cream">
                {activeOrigin.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-cream/80">
                {activeOrigin.description}
              </p>

              <dl className="mt-6 grid gap-4 border-t border-crema/15 pt-5 sm:grid-cols-3">
                <div>
                  <dt className="text-[11px] uppercase tracking-editorial text-cream/55">
                    Altitude
                  </dt>
                  <dd className="mt-1 text-xs font-medium text-cream sm:text-sm">
                    {activeOrigin.altitude}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-editorial text-cream/55">
                    Process
                  </dt>
                  <dd className="mt-1 text-xs font-medium text-cream sm:text-sm">
                    {activeOrigin.process}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-editorial text-cream/55">
                    Tasting Notes
                  </dt>
                  <dd className="mt-1 text-xs font-medium text-crema sm:text-sm">
                    {activeOrigin.notes}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
