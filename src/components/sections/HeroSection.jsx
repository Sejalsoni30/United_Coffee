import { useEffect, useRef, useState } from 'react';
import { View, PerspectiveCamera } from '@react-three/drei';
import gsap from 'gsap';
import { ArrowDownRight } from 'lucide-react';
import { BUSINESS, HERO } from '../../data/content';
import { HeroScene } from '../canvas/HeroScene';

export function HeroSection({
  appReady = true,
  webglSupported = true,
  particleScale = 1,
  reducedMotion = false,
  onExploreProcess,
  onDiscoverCoffee,
  onVisibilityChange,
}) {
  const sectionRef = useRef(null);
  const viewRef = useRef(null);
  const [introProgress, setIntroProgress] = useState(reducedMotion ? 1 : 0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(true);

  // Track visibility to pause off-screen 3D rendering
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        onVisibilityChange?.('hero', entry.isIntersecting);
      },
      { rootMargin: '180px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [onVisibilityChange]);

  // Hero Intro Sequence:
  // 1. background fades in -> 2. beans drift in -> 3. cup revealed -> 4. splash plays -> 5. headline & buttons animate in
  useEffect(() => {
    if (!appReady) return;
    if (reducedMotion) {
      setIntroProgress(1);
      return;
    }

    const proxy = { p: 0 };
    const ctx = gsap.context(() => {
      gsap.set('.hero-stagger', { opacity: 0, y: 26 });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '.hero-bg-glow',
        { opacity: 0 },
        { opacity: 1, duration: 0.7 }
      )
        .to(
          proxy,
          {
            p: 1,
            duration: 1.5,
            ease: 'power2.out',
            onUpdate: () => setIntroProgress(proxy.p),
          },
          0.1
        )
        .to(
          '.hero-stagger',
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.1,
          },
          0.85
        );
    }, sectionRef);

    return () => ctx.revert();
  }, [appReady, reducedMotion]);

  const handleMouseMove = (e) => {
    if (reducedMotion) return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    setPointer({ x: x * 0.85, y: y * 0.65 });
  };

  const hasCustomSplashVideo = Boolean(
    BUSINESS.mediaOverrides?.heroSplashWebm || BUSINESS.mediaOverrides?.heroSplashMovSafari
  );

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      aria-label="Hero"
      className="relative flex min-h-screen items-center overflow-hidden bg-espresso pb-16 pt-28 sm:pt-32 lg:pb-20"
    >
      {/* Warm ambient studio glow */}
      <div
        aria-hidden="true"
        className="hero-bg-glow pointer-events-none absolute -right-24 top-1/4 h-[520px] w-[520px] rounded-full bg-caramel/20 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="hero-bg-glow pointer-events-none absolute -left-32 bottom-10 h-[420px] w-[420px] rounded-full bg-cocoa/40 blur-[120px]"
      />

      <div className="relative z-30 mx-auto grid w-full max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:px-10">
        {/* Copy Column (Top on mobile, Left on desktop) */}
        <div className="lg:col-span-6">
          <p className="hero-stagger text-xs font-semibold uppercase tracking-widePlus text-crema">
            {HERO.eyebrow}
          </p>

          <h1 className="hero-stagger mt-5 font-display text-5xl font-semibold leading-[1.02] text-cream sm:text-6xl lg:text-7xl">
            {HERO.headline}
          </h1>

          <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-cream/80 sm:text-lg">
            {HERO.description}
          </p>

          <div className="hero-stagger mt-9 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href="#process"
              onClick={(e) => {
                e.preventDefault();
                onExploreProcess?.();
              }}
              className="touch-target inline-flex items-center justify-center gap-2 rounded-full bg-crema px-7 py-3.5 text-xs font-semibold uppercase tracking-editorial text-espresso shadow-glow transition hover:bg-cream"
            >
              {HERO.primaryCta}
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#origins"
              onClick={(e) => {
                e.preventDefault();
                onDiscoverCoffee?.();
              }}
              className="touch-target inline-flex items-center justify-center rounded-full border border-crema/40 bg-roast/70 px-7 py-3.5 text-xs font-semibold uppercase tracking-editorial text-cream transition hover:border-crema hover:bg-cocoa/70"
            >
              {HERO.secondaryCta}
            </a>
          </div>
        </div>

        {/* 3D Cup Stage Column (Below on mobile with zero overlap, Right on desktop) */}
        <div className="relative lg:col-span-6">
          <div
            ref={viewRef}
            className="relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[560px]"
          >
            {webglSupported ? (
              isVisible && (
                <View track={viewRef} className="h-full w-full">
                  <PerspectiveCamera makeDefault position={[0, 1.45, 6.25]} fov={36} />
                  <HeroScene
                    introProgress={introProgress}
                    pointer={pointer}
                    particleScale={particleScale}
                    reducedMotion={reducedMotion}
                  />
                </View>
              )
            ) : (
              <img
                src="/og-image.jpg"
                alt="UNITED COFFEE ceramic latte cup with rosetta art and floating roasted coffee beans"
                className="h-full w-full rounded-3xl object-cover shadow-glass"
              />
            )}

            {/* Optional Blender pre-rendered fluid overlay when supplied in content.js */}
            {hasCustomSplashVideo && (
              <video
                autoPlay
                muted
                playsInline
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-contain"
              >
                {BUSINESS.mediaOverrides.heroSplashMovSafari && (
                  <source
                    src={BUSINESS.mediaOverrides.heroSplashMovSafari}
                    type="video/quicktime"
                  />
                )}
                {BUSINESS.mediaOverrides.heroSplashWebm && (
                  <source
                    src={BUSINESS.mediaOverrides.heroSplashWebm}
                    type="video/webm"
                  />
                )}
              </video>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
