import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, PerspectiveCamera } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { ART_OF_COFFEE } from '../../data/content';
import { JourneyScene } from '../canvas/JourneyScene';
import { LiveAnnouncement } from '../ui/LiveAnnouncement';
import { hasOpenModal, isTypingTarget } from '../../hooks/useEscapeKey';
import { useRovingTabList } from '../../hooks/useRovingTabList';

gsap.registerPlugin(ScrollTrigger);

function getLiveStageTelemetry(stageIndex, localProgress) {
  if (stageIndex === 1) {
    // Roasting live temperature & roast level
    const temp = Math.round(142 + localProgress * 76);
    const level =
      localProgress < 0.25
        ? 'Green'
        : localProgress < 0.5
        ? 'Yellowing'
        : localProgress < 0.78
        ? 'Medium City'
        : 'Dark Roast';
    return [
      { label: 'Drum Temp', value: `${temp} °C` },
      { label: 'Roast Level', value: level },
    ];
  }
  if (stageIndex === 3) {
    // Extraction live shot timer & yield weight
    const extractT = Math.max(0, (localProgress - 0.32) / 0.62);
    const clamped = Math.min(1, extractT);
    const seconds = Math.round(clamped * 28);
    const grams = (clamped * 37).toFixed(1);
    return [
      { label: 'Shot Timer', value: `${String(seconds).padStart(2, '0')} s` },
      { label: 'Yield Weight', value: `${grams} g` },
    ];
  }
  return null;
}

export function ArtOfCoffeeSection({
  webglSupported = true,
  particleScale = 1,
  reducedMotion = false,
  onVisibilityChange,
}) {
  const wrapperRef = useRef(null);
  const pinnedRef = useRef(null);
  const viewRef = useRef(null);
  const stRef = useRef(null);

  const [progress, setProgress] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const stageCount = ART_OF_COFFEE.stages.length;
  const activeStageIndex = Math.min(stageCount - 1, Math.floor(progress * stageCount));
  const localProgress = Math.min(
    1,
    Math.max(0, (progress - activeStageIndex / stageCount) * stageCount)
  );
  const currentStage = ART_OF_COFFEE.stages[activeStageIndex];
  const liveTelemetry = useMemo(
    () => getLiveStageTelemetry(activeStageIndex, localProgress),
    [activeStageIndex, localProgress]
  );

  // Track visibility to pause off-screen 3D rendering
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        onVisibilityChange?.('journey', entry.isIntersecting);
        if (!entry.isIntersecting) setAutoPlay(false);
      },
      { rootMargin: '180px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [onVisibilityChange]);

  // Bidirectional ScrollTrigger pinning the full-screen 3D scene
  useEffect(() => {
    if (reducedMotion) return;
    const triggerEl = wrapperRef.current;
    const pinEl = pinnedRef.current;
    if (!triggerEl || !pinEl) return;

    const ctx = gsap.context(() => {
      stRef.current = ScrollTrigger.create({
        trigger: triggerEl,
        pin: pinEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.65,
        anticipatePin: 1,
        onUpdate: (self) => {
          setProgress(self.progress);
        },
      });
    }, wrapperRef);

    return () => {
      stRef.current = null;
      ctx.revert();
    };
  }, [reducedMotion]);

  // Auto-play smoothly advances scroll through the pinned journey (and stops on manual wheel/touch)
  useEffect(() => {
    if (!autoPlay || reducedMotion) return;
    let raf = null;
    let last = performance.now();

    const stopAuto = () => setAutoPlay(false);
    window.addEventListener('wheel', stopAuto, { passive: true, once: true });
    window.addEventListener('touchstart', stopAuto, { passive: true, once: true });

    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = stRef.current;
      if (st) {
        const span = st.end - st.start;
        const nextScroll = window.scrollY + span * dt * 0.065;
        if (nextScroll >= st.end) {
          window.scrollTo({ top: st.end, behavior: 'auto' });
          setAutoPlay(false);
          return;
        }
        window.scrollTo({ top: nextScroll, behavior: 'auto' });
      }
      raf = window.requestAnimationFrame(step);
    };

    raf = window.requestAnimationFrame(step);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('wheel', stopAuto);
      window.removeEventListener('touchstart', stopAuto);
    };
  }, [autoPlay, reducedMotion]);

  const jumpToStage = (index) => {
    setAutoPlay(false);
    const clamped = Math.max(0, Math.min(stageCount - 1, index));
    // Target center-plus-action point of the stage window
    const targetProgress = (clamped + 0.58) / stageCount;
    setProgress(targetProgress);

    if (reducedMotion || !stRef.current) {
      wrapperRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
      return;
    }

    const st = stRef.current;
    const targetY = st.start + (st.end - st.start) * targetProgress;
    window.scrollTo({ top: targetY, behavior: 'auto' });
    ScrollTrigger.update();
  };

  const jumpToStageRef = useRef(jumpToStage);
  jumpToStageRef.current = jumpToStage;

  useEffect(() => {
    const onJumpStage = (e) => {
      const idx = e?.detail?.stageIndex;
      if (typeof idx === 'number') {
        jumpToStageRef.current(idx);
      }
    };
    window.addEventListener('united:jump-stage', onJumpStage);
    return () => window.removeEventListener('united:jump-stage', onJumpStage);
  }, []);

  // Switch between stages 1–6 via number keys when section is focused or active in viewport
  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        isTypingTarget(e.target) ||
        hasOpenModal()
      ) {
        return;
      }

      const stageNum = Number(e.key);
      if (!Number.isInteger(stageNum) || stageNum < 1 || stageNum > stageCount) {
        return;
      }

      const wrapper = wrapperRef.current;
      if (!wrapper) return;
      const activeEl = document.activeElement;
      const isFocused = Boolean(activeEl && wrapper.contains(activeEl));
      const viewTarget = pinnedRef.current || wrapper;
      const rect = viewTarget.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isActiveInView = rect.top < vh * 0.75 && rect.bottom > vh * 0.25;

      if (!isFocused && !isActiveInView) return;

      e.preventDefault();
      jumpToStageRef.current(stageNum - 1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stageCount]);

  const getStageKey = useCallback((stage) => stage.id, []);
  const handleSelectStage = useCallback((_, index) => {
    jumpToStageRef.current(index);
  }, []);
  const { registerTabRef, handleTabKeyDown } = useRovingTabList({
    items: ART_OF_COFFEE.stages,
    getKey: getStageKey,
    onSelect: handleSelectStage,
  });

  const stageAnnouncement = `Stage ${currentStage.number} of 0${stageCount}: ${currentStage.title}. ${currentStage.caption}`;

  const handleNext = () => {
    const nextIdx = (activeStageIndex + 1) % stageCount;
    jumpToStage(nextIdx);
  };

  return (
    <section
      id="process"
      ref={wrapperRef}
      tabIndex={-1}
      aria-label="The Art of Coffee"
      className={`relative border-t border-crema/10 bg-roast/30 focus:outline-none ${
        reducedMotion ? 'min-h-screen' : 'min-h-[460vh]'
      }`}
    >
      <LiveAnnouncement id="process-stage-live" message={stageAnnouncement} />
      <div
        ref={pinnedRef}
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden px-3 pb-3 pt-[72px] sm:px-6 sm:pb-5 sm:pt-20 lg:h-screen lg:px-10 lg:pb-6 lg:pt-24"
      >
        {/* Top Editorial Header */}
        <div className="relative z-30 mx-auto w-full max-w-7xl text-center">
          <p className="text-[10px] font-semibold uppercase tracking-widePlus text-crema sm:text-xs">
            {ART_OF_COFFEE.eyebrow}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold leading-tight text-cream sm:mt-2 sm:text-4xl lg:text-5xl">
            {ART_OF_COFFEE.heading}
          </h2>
          <p className="mx-auto mt-1 hidden max-w-xl text-xs text-cream/75 sm:block sm:text-sm">
            {ART_OF_COFFEE.subtitle}
          </p>
        </div>

        {/* Center 3D Stage + Floating Glass Info Card */}
        <div className="relative z-30 mx-auto my-auto grid w-full max-w-7xl items-center gap-3 py-2 sm:gap-5 lg:grid-cols-12 lg:gap-6 lg:py-4">
          {/* 3D Viewport */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div
              ref={viewRef}
              className="relative mx-auto h-[210px] w-full max-w-[640px] sm:h-[290px] lg:h-[440px]"
            >
              {webglSupported ? (
                isVisible && (
                  <View track={viewRef} className="h-full w-full">
                    <PerspectiveCamera makeDefault position={[0, 0.65, 5.2]} fov={36} />
                    <JourneyScene
                      progress={progress}
                      particleScale={particleScale}
                      reducedMotion={reducedMotion}
                    />
                  </View>
                )
              ) : (
                <img
                  src={`${import.meta.env.BASE_URL}og-image.jpg`}
                  alt={currentStage.title}
                  className="h-full w-full rounded-3xl object-cover shadow-glass"
                />
              )}
            </div>
          </div>

          {/* Stage Details Glass Panel */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <div
              id="process-stage-panel"
              role="tabpanel"
              aria-labelledby={`process-tab-${currentStage.id}`}
              className="glass-panel rounded-2xl p-3.5 shadow-glass sm:rounded-3xl sm:p-5 lg:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-widePlus text-crema sm:text-xs">
                  Stage {currentStage.number} / 0{stageCount}
                </span>
                <span className="h-1.5 w-16 overflow-hidden rounded-full bg-cocoa sm:w-20">
                  <span
                    className={`block h-full bg-crema ${reducedMotion ? '' : 'transition-all duration-200'}`}
                    style={{ width: `${Math.round(((activeStageIndex + 1) / stageCount) * 100)}%` }}
                  />
                </span>
              </div>

              <h3 className="mt-1.5 font-display text-2xl font-semibold text-cream sm:mt-3 sm:text-3xl lg:text-4xl">
                {currentStage.title}
              </h3>

              <p className="mt-1.5 text-xs leading-relaxed text-cream/80 sm:mt-3 sm:text-sm">
                {currentStage.caption}
              </p>

              {/* Live Stage Telemetry (Roasting Temp/Level & Extraction Timer/Weight) */}
              {liveTelemetry && (
                <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-crema/25 bg-espresso/75 p-2.5 sm:mt-5 sm:gap-3 sm:rounded-2xl sm:p-3.5">
                  {liveTelemetry.map((item) => (
                    <div key={item.label}>
                      <p className="text-[10px] uppercase tracking-editorial text-crema/75 sm:text-[11px]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 font-display text-lg font-semibold tabular-nums text-crema sm:mt-1 sm:text-xl">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Stage Metrics */}
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-crema/15 pt-2.5 sm:mt-5 sm:gap-x-4 sm:gap-y-3 sm:pt-4">
                {currentStage.metrics.slice(0, 4).map((m, idx) => (
                  <div key={m.label} className={idx >= 2 ? 'hidden sm:block' : ''}>
                    <dt className="text-[10px] uppercase tracking-editorial text-cream/55 sm:text-[11px]">
                      {m.label}
                    </dt>
                    <dd className="mt-0.5 text-[11px] font-medium text-cream sm:text-sm">
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Bottom 6-Step Clickable Progress Bar + Controls */}
        <div className="relative z-30 mx-auto w-full max-w-7xl">
          <div className="glass-panel flex flex-col gap-2 rounded-2xl p-2.5 sm:p-3 lg:flex-row lg:items-center lg:justify-between lg:px-5">
            {/* 6-step progress pills */}
            <div
              role="tablist"
              aria-label="Coffee journey stages"
              className="grid grid-cols-6 gap-1 sm:gap-1.5 lg:flex lg:flex-1 lg:items-center lg:gap-2"
            >
              {ART_OF_COFFEE.stages.map((stage, idx) => {
                const isActive = idx === activeStageIndex;
                const isCompleted = idx < activeStageIndex;
                return (
                  <button
                    key={stage.id}
                    ref={(el) => registerTabRef(stage.id, el)}
                    id={`process-tab-${stage.id}`}
                    type="button"
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isActive}
                    aria-controls="process-stage-panel"
                    aria-keyshortcuts={String(idx + 1)}
                    aria-label={`Stage ${stage.number}: ${stage.title} (Shortcut ${idx + 1})`}
                    onClick={() => jumpToStage(idx)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`touch-target flex min-w-0 flex-1 items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-medium ${
                      reducedMotion ? '' : 'transition'
                    } sm:px-2.5 sm:text-xs ${
                      isActive
                        ? 'bg-crema text-espresso shadow-glow'
                        : isCompleted
                        ? 'border border-crema/30 bg-cocoa/60 text-crema'
                        : 'border border-crema/10 bg-espresso/50 text-cream/70 hover:border-crema/35 hover:text-cream'
                    }`}
                  >
                    <span className="tabular-nums font-semibold">{stage.number}</span>
                    <span className="hidden truncate md:inline lg:hidden xl:inline">
                      {stage.shortTitle || stage.title.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Auto-Play & Next Stage Controls */}
            <div className="flex shrink-0 items-center justify-end gap-2">
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={() => setAutoPlay((v) => !v)}
                  aria-pressed={autoPlay}
                  className="touch-target inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-crema/30 bg-espresso/70 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-editorial text-cream transition hover:border-crema sm:flex-initial sm:px-4 sm:text-xs"
                >
                  {autoPlay ? (
                    <>
                      <Pause className="h-3.5 w-3.5 text-crema" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 text-crema" />
                      Auto play
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="touch-target inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-crema px-3.5 py-2 text-[11px] font-semibold uppercase tracking-editorial text-espresso transition hover:bg-cream sm:flex-initial sm:px-4 sm:text-xs"
              >
                Next stage
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
