import { useEffect, useRef, useState } from 'react';
import { View, PerspectiveCamera } from '@react-three/drei';
import gsap from 'gsap';
import { Check, RotateCw, Sparkles } from 'lucide-react';
import { BREW_EXPERIENCE, BUSINESS } from '../../data/content';
import { BrewScene } from '../canvas/BrewScene';

export function PerfectCupSection({
  webglSupported = true,
  reducedMotion = false,
  onVisibilityChange,
}) {
  const sectionRef = useRef(null);
  const viewRef = useRef(null);
  const tweenRef = useRef(null);

  const [selectedId, setSelectedId] = useState(BREW_EXPERIENCE.drinks[2].id); // Default: Latte
  const [brewProgress, setBrewProgress] = useState(0);
  const [isBrewing, setIsBrewing] = useState(false);
  const [hasBrewed, setHasBrewed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const activeDrink =
    BREW_EXPERIENCE.drinks.find((d) => d.id === selectedId) || BREW_EXPERIENCE.drinks[0];

  const orderingHref = BUSINESS.orderingUrl
    ? BUSINESS.orderingUrl
    : BUSINESS.whatsapp
    ? `https://wa.me/${BUSINESS.whatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
        `Hello ${BUSINESS.brand}, I'd like to order a ${activeDrink.name}.`
      )}`
    : BUSINESS.phone
    ? `tel:${BUSINESS.phone}`
    : '';

  const showOrderCta = Boolean(activeDrink.price && BUSINESS.currency && orderingHref);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        onVisibilityChange?.('brew', entry.isIntersecting);
      },
      { rootMargin: '40px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [onVisibilityChange]);

  useEffect(() => {
    const onSelectDrink = (e) => {
      const nextId = e?.detail?.drinkId;
      if (!nextId) return;
      if (BREW_EXPERIENCE.drinks.some((d) => d.id === nextId)) {
        tweenRef.current?.kill();
        setSelectedId(nextId);
        setIsBrewing(false);
        setHasBrewed(false);
        setBrewProgress(reducedMotion ? 1 : 0);
      }
    };
    window.addEventListener('united:select-drink', onSelectDrink);
    return () => {
      tweenRef.current?.kill();
      window.removeEventListener('united:select-drink', onSelectDrink);
    };
  }, [reducedMotion]);

  const handleSelectDrink = (id) => {
    tweenRef.current?.kill();
    setSelectedId(id);
    setIsBrewing(false);
    setHasBrewed(false);
    setBrewProgress(reducedMotion ? 1 : 0);
  };

  const startBrewing = () => {
    tweenRef.current?.kill();
    if (reducedMotion) {
      setBrewProgress(1);
      setIsBrewing(false);
      setHasBrewed(true);
      return;
    }

    setIsBrewing(true);
    setHasBrewed(false);
    setBrewProgress(0);
    const proxy = { p: 0 };
    const duration = Math.max(2.6, activeDrink.steps.length * 0.95);
    tweenRef.current = gsap.to(proxy, {
      p: 1,
      duration,
      ease: 'power1.inOut',
      onUpdate: () => setBrewProgress(proxy.p),
      onComplete: () => {
        setIsBrewing(false);
        setHasBrewed(true);
      },
    });
  };

  const stepCount = activeDrink.steps.length;

  return (
    <section
      id="brew"
      ref={sectionRef}
      aria-label={BREW_EXPERIENCE.heading}
      className="relative border-t border-crema/10 bg-espresso px-4 py-24 sm:px-6 lg:px-10"
    >
      <div className="relative z-30 mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
            {BREW_EXPERIENCE.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold text-cream sm:text-5xl lg:text-6xl">
            {BREW_EXPERIENCE.heading}
          </h2>
          <p className="mt-4 text-sm text-cream/75 sm:text-base">
            {BREW_EXPERIENCE.subtitle}
          </p>
        </div>

        {/* Drink Selector Tabs */}
        <div
          role="tablist"
          aria-label="Coffee beverages"
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
        >
          {BREW_EXPERIENCE.drinks.map((drink) => {
            const active = drink.id === selectedId;
            return (
              <button
                key={drink.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectDrink(drink.id)}
                className={`touch-target rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-editorial transition ${
                  active
                    ? 'bg-crema text-espresso shadow-glow'
                    : 'border border-crema/25 bg-roast/70 text-cream/80 hover:border-crema/60 hover:text-cream'
                }`}
              >
                {drink.name}
              </button>
            );
          })}
        </div>

        {/* Interactive Stage + Step Checklist */}
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12">
          {/* 3D Glass Cup Viewport */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto aspect-square w-full max-w-[310px] rounded-3xl border border-crema/15 bg-gradient-to-b from-roast/50 to-espresso shadow-glass sm:max-w-[400px] lg:max-w-[440px]">
              <div
                ref={viewRef}
                className="pointer-events-auto h-full w-full touch-pan-y"
              >
                {webglSupported ? (
                  isVisible && (
                    <View track={viewRef} className="h-full w-full">
                      <PerspectiveCamera makeDefault position={[0, 0.72, 3.65]} fov={36} />
                      <BrewScene
                        drink={activeDrink}
                        brewProgress={hasBrewed || isBrewing ? brewProgress : 0.05}
                        canOrbit={hasBrewed || !isBrewing}
                        reducedMotion={reducedMotion}
                      />
                    </View>
                  )
                ) : (
                  <img
                    src={`${import.meta.env.BASE_URL}og-image.jpg`}
                    alt={`${activeDrink.name} glass presentation`}
                    className="h-full w-full rounded-3xl object-cover"
                  />
                )}
              </div>

              {/* Drag to inspect hint once brewed */}
              {webglSupported && (
                <div className="pointer-events-none absolute bottom-4 left-1/2 flex w-max max-w-[90%] -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-crema/20 bg-espresso/85 px-4 py-1.5 text-[11px] uppercase tracking-editorial text-cream/80 backdrop-blur-sm">
                  <RotateCw className="h-3.5 w-3.5 shrink-0 text-crema" />
                  <span>
                    {hasBrewed ? 'Drag or touch to rotate 360°' : 'Interactive 3D Glass'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Recipe Details + Layer Steps + CTA */}
          <div className="lg:col-span-6">
            <div className="glass-panel rounded-3xl p-6 shadow-glass sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-editorial text-crema">
                    {activeDrink.ratio}
                  </p>
                  <h3 className="mt-1 font-display text-4xl font-semibold text-cream">
                    {activeDrink.name}
                  </h3>
                </div>
                {activeDrink.price && BUSINESS.currency && (
                  <p className="font-display text-3xl font-semibold text-crema">
                    {BUSINESS.currency} {activeDrink.price}
                  </p>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-cream/80">
                {activeDrink.description}
              </p>

              {/* Step Checklist */}
              <ul className="mt-6 space-y-3" aria-label="Brewing steps">
                {activeDrink.steps.map((step, idx) => {
                  const threshold = (idx + 0.78) / stepCount;
                  const activeStart = idx / stepCount;
                  const completed = brewProgress >= threshold || hasBrewed;
                  const activeNow =
                    isBrewing && !completed && brewProgress >= activeStart;

                  return (
                    <li
                      key={step.id}
                      className={`flex items-center gap-3.5 rounded-2xl border px-4 py-3 text-sm transition ${
                        completed
                          ? 'border-crema/45 bg-cocoa/45 text-cream'
                          : activeNow
                          ? 'border-caramel/60 bg-roast/80 text-crema'
                          : 'border-crema/10 bg-espresso/50 text-cream/55'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs transition ${
                          completed
                            ? 'border-crema bg-crema text-espresso'
                            : activeNow
                            ? 'border-caramel text-crema'
                            : 'border-crema/25 text-cream/50'
                        }`}
                      >
                        {completed ? (
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                        ) : (
                          idx + 1
                        )}
                      </span>
                      <span>{step.label}</span>
                    </li>
                  );
                })}
              </ul>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={startBrewing}
                  disabled={isBrewing}
                  className="touch-target inline-flex items-center justify-center gap-2 rounded-full bg-crema px-7 py-3.5 text-xs font-semibold uppercase tracking-editorial text-espresso shadow-glow transition hover:bg-cream disabled:cursor-wait disabled:opacity-75"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {isBrewing
                    ? 'Brewing...'
                    : hasBrewed
                    ? BREW_EXPERIENCE.replayLabel
                    : BREW_EXPERIENCE.ctaLabel}
                </button>

                {showOrderCta && (
                  <a
                    href={orderingHref}
                    target={BUSINESS.orderingUrl || BUSINESS.whatsapp ? '_blank' : undefined}
                    rel={
                      BUSINESS.orderingUrl || BUSINESS.whatsapp
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    className="touch-target inline-flex items-center justify-center rounded-full border border-crema/40 bg-roast px-7 py-3.5 text-xs font-semibold uppercase tracking-editorial text-crema transition hover:border-crema hover:bg-cocoa"
                  >
                    Order {activeDrink.name}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
