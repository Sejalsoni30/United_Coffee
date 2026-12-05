import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GALLERY } from '../../data/content';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useRovingTabList } from '../../hooks/useRovingTabList';
import { LiveAnnouncement } from '../ui/LiveAnnouncement';

import gal1_480 from '../../assets/gallery/gal-1-480.webp';
import gal1_800 from '../../assets/gallery/gal-1-800.webp';
import gal1_1200 from '../../assets/gallery/gal-1-1200.webp';
import gal2_480 from '../../assets/gallery/gal-2-480.webp';
import gal2_800 from '../../assets/gallery/gal-2-800.webp';
import gal2_1200 from '../../assets/gallery/gal-2-1200.webp';
import gal3_480 from '../../assets/gallery/gal-3-480.webp';
import gal3_800 from '../../assets/gallery/gal-3-800.webp';
import gal3_1200 from '../../assets/gallery/gal-3-1200.webp';
import gal4_480 from '../../assets/gallery/gal-4-480.webp';
import gal4_800 from '../../assets/gallery/gal-4-800.webp';
import gal4_1200 from '../../assets/gallery/gal-4-1200.webp';
import gal5_480 from '../../assets/gallery/gal-5-480.webp';
import gal5_800 from '../../assets/gallery/gal-5-800.webp';
import gal5_1200 from '../../assets/gallery/gal-5-1200.webp';
import gal6_480 from '../../assets/gallery/gal-6-480.webp';
import gal6_800 from '../../assets/gallery/gal-6-800.webp';
import gal6_1200 from '../../assets/gallery/gal-6-1200.webp';

gsap.registerPlugin(ScrollTrigger);

const RESPONSIVE_IMAGES = {
  'gal-1': { w480: gal1_480, w800: gal1_800, w1200: gal1_1200 },
  'gal-2': { w480: gal2_480, w800: gal2_800, w1200: gal2_1200 },
  'gal-3': { w480: gal3_480, w800: gal3_800, w1200: gal3_1200 },
  'gal-4': { w480: gal4_480, w800: gal4_800, w1200: gal4_1200 },
  'gal-5': { w480: gal5_480, w800: gal5_800, w1200: gal5_1200 },
  'gal-6': { w480: gal6_480, w800: gal6_800, w1200: gal6_1200 },
};

// Desktop 12-col + Tablet 2-col editorial bento spans (zero holes)
function getBentoGridClasses(itemId, activeFilter, filteredCount) {
  if (activeFilter !== 'All') {
    if (filteredCount === 1) {
      return 'md:col-span-2 md:row-span-2 lg:col-span-12 lg:row-span-2 min-h-[280px] md:min-h-0';
    }
    if (filteredCount === 2) {
      return 'md:col-span-1 md:row-span-2 lg:col-span-6 lg:row-span-2 min-h-[260px] md:min-h-0';
    }
    return 'md:col-span-1 md:row-span-1 lg:col-span-4 lg:row-span-2 min-h-[240px] md:min-h-0';
  }

  switch (itemId) {
    case 'gal-1':
      // Large editorial feature tile (cols 1-5, rows 1-2)
      return 'md:col-span-2 md:row-span-2 lg:col-start-1 lg:col-span-5 lg:row-start-1 lg:row-span-2 min-h-[320px] md:min-h-0';
    case 'gal-2':
      // Wide top-right tile (cols 6-12, row 1)
      return 'md:col-span-1 md:row-span-1 lg:col-start-6 lg:col-span-7 lg:row-start-1 lg:row-span-1 min-h-[240px] md:min-h-0';
    case 'gal-3':
      // Compact mid tile (cols 6-8, row 2)
      return 'md:col-span-1 md:row-span-1 lg:col-start-6 lg:col-span-3 lg:row-start-2 lg:row-span-1 min-h-[240px] md:min-h-0';
    case 'gal-6':
      // Tall right tile spanning rows 2 & 3 (cols 9-12, rows 2-3)
      return 'md:col-span-2 md:row-span-1 lg:col-start-9 lg:col-span-4 lg:row-start-2 lg:row-span-2 min-h-[300px] md:min-h-0';
    case 'gal-4':
      // Bottom-left wide tile (cols 1-4, row 3)
      return 'md:col-span-1 md:row-span-1 lg:col-start-1 lg:col-span-4 lg:row-start-3 lg:row-span-1 min-h-[240px] md:min-h-0';
    case 'gal-5':
      // Bottom-center tile (cols 5-8, row 3)
      return 'md:col-span-1 md:row-span-1 lg:col-start-5 lg:col-span-4 lg:row-start-3 lg:row-span-1 min-h-[240px] md:min-h-0';
    default:
      return 'md:col-span-1 lg:col-span-4 lg:row-span-1 min-h-[240px] md:min-h-0';
  }
}

function SubtleSteamOverlay({ disabled }) {
  if (disabled) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-1/3 flex justify-center overflow-hidden"
    >
      <span
        className="gallery-steam-wisp h-20 w-10 rounded-full bg-cream/25 blur-xl"
        style={{ animationDelay: '0s' }}
      />
      <span
        className="gallery-steam-wisp -ml-4 h-24 w-12 rounded-full bg-crema/20 blur-xl"
        style={{ animationDelay: '1.4s' }}
      />
      <span
        className="gallery-steam-wisp -ml-3 h-16 w-8 rounded-full bg-cream/20 blur-lg"
        style={{ animationDelay: '2.7s' }}
      />
    </div>
  );
}

function BentoTile({
  item,
  gridClass,
  canHover,
  reducedMotion,
  isDimmed,
  onHoverChange,
  onOpen,
  registerRef,
}) {
  const tileRef = useRef(null);
  const imgs = RESPONSIVE_IMAGES[item.id];

  // Smooth spring 3D tilt (max 5 deg) + cursor spotlight using transforms only
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rawSpotX = useMotionValue(0);
  const rawSpotY = useMotionValue(0);
  const spotOpacity = useMotionValue(0);

  const rotateX = useSpring(rawRx, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 260, damping: 24 });
  const spotX = useSpring(rawSpotX, { stiffness: 320, damping: 28 });
  const spotY = useSpring(rawSpotY, { stiffness: 320, damping: 28 });
  const spotTransform = useTransform(
    [spotX, spotY],
    ([x, y]) => `translate3d(${x - 140}px, ${y - 140}px, 0)`
  );

  const handleMouseMove = (e) => {
    if (!canHover || reducedMotion || !tileRef.current) return;
    onHoverChange(item.id);
    const rect = tileRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    // Clamp strictly within [-5, +5] degrees
    rawRx.set((0.5 - py) * 10);
    rawRy.set((px - 0.5) * 10);
    rawSpotX.set(e.clientX - rect.left);
    rawSpotY.set(e.clientY - rect.top);
    spotOpacity.set(1);
  };

  const handleMouseEnter = () => {
    if (!canHover) return;
    onHoverChange(item.id);
  };

  const handleMouseLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    spotOpacity.set(0);
    if (canHover) onHoverChange(null);
  };

  const sizesAttr =
    item.id === 'gal-1' || item.id === 'gal-2'
      ? '(max-width: 767px) 92vw, (max-width: 1023px) 48vw, 48vw'
      : '(max-width: 767px) 92vw, (max-width: 1023px) 48vw, 33vw';

  return (
    <motion.div
      layout={!reducedMotion}
      transition={{ duration: reducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{
        perspective: canHover && !reducedMotion ? 900 : undefined,
      }}
      className={`gallery-reveal ${gridClass}`}
    >
      <motion.button
        ref={(el) => {
          tileRef.current = el;
          registerRef(item.id, el);
        }}
        layoutId={reducedMotion ? undefined : `gallery-card-${item.id}`}
        type="button"
        onClick={() => onOpen(item.id)}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label={`${item.title} — ${item.description}`}
        animate={{ opacity: isDimmed ? 0.56 : 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.25 }}
        style={{
          rotateX: canHover && !reducedMotion ? rotateX : 0,
          rotateY: canHover && !reducedMotion ? rotateY : 0,
        }}
        className="group relative block h-full w-full overflow-hidden rounded-2xl border border-crema/15 bg-roast text-left shadow-glass focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crema focus-visible:ring-offset-2 focus-visible:ring-offset-espresso"
      >
        {/* Parallax frame inside overflow-hidden tile */}
        <div className="gallery-parallax pointer-events-none absolute inset-x-0 -top-[8%] z-0 h-[116%] w-full will-change-transform">
          <picture className="block h-full w-full">
            <source
              type="image/webp"
              srcSet={`${imgs.w480} 480w, ${imgs.w800} 800w, ${imgs.w1200} 1200w`}
              sizes={sizesAttr}
            />
            <img
              src={imgs.w800}
              alt={item.alt}
              width={item.width}
              height={item.height}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover will-change-transform ${
                reducedMotion
                  ? ''
                  : 'transition-transform duration-500 ease-out group-hover:scale-[1.06]'
              }`}
            />
          </picture>
        </div>

        {/* Subtle animated steam only on hot drink photos */}
        {item.hotDrink && <SubtleSteamOverlay disabled={reducedMotion} />}

        {/* Soft warm light following cursor (desktop hover only, transform + opacity) */}
        {canHover && !reducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              transform: spotTransform,
              opacity: spotOpacity,
            }}
            className="pointer-events-none absolute left-0 top-0 z-10 h-[280px] w-[280px] rounded-full bg-[radial-gradient(circle,rgba(226,184,120,0.24)_0%,rgba(192,122,62,0.1)_42%,transparent_70%)] transition-opacity duration-300 will-change-transform"
          />
        )}

        {/* Editorial legibility gradient */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-espresso/92 via-espresso/30 to-transparent transition-opacity duration-300 ${
            canHover ? 'opacity-70 group-hover:opacity-95 group-focus-visible:opacity-95' : 'opacity-90'
          }`}
        />

        {/* Title & short description: slides up on hover (desktop), always visible on touch */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-5 sm:p-6">
          <div
            className={`transition-all duration-300 ease-out ${
              canHover && !reducedMotion
                ? 'translate-y-2 group-hover:translate-y-0 group-focus-visible:translate-y-0'
                : 'translate-y-0'
            }`}
          >
            <h3 className="font-display text-2xl font-medium leading-tight text-cream sm:text-[1.65rem]">
              {item.title}
            </h3>
            <p
              className={`mt-1.5 line-clamp-2 text-xs leading-relaxed text-cream/80 transition-all duration-300 sm:text-sm ${
                canHover && !reducedMotion
                  ? 'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100'
                  : 'translate-y-0 opacity-100'
              }`}
            >
              {item.description}
            </p>
          </div>
        </div>
      </motion.button>
    </motion.div>
  );
}

export function GallerySection() {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const triggerRefs = useRef({});
  const lastOpenedIdRef = useRef(null);

  const touchStartRef = useRef(null);
  const pinchStartDistRef = useRef(null);
  const pinchStartZoomRef = useRef(1);
  const dragStartRef = useRef(null);
  const hasRevealedRef = useRef(false);

  const reducedMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [hoveredId, setHoveredId] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Detect hover/pointer capability accurately (disable tilt/spotlight on touch devices)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setCanHover(mq.matches);
    const onChange = (e) => setCanHover(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'All') return GALLERY.items;
    return GALLERY.items.filter((item) => item.category === activeFilter);
  }, [activeFilter]);

  const activeIndex = useMemo(() => {
    if (!activeId) return -1;
    return filteredItems.findIndex((item) => item.id === activeId);
  }, [activeId, filteredItems]);

  const activeItem = activeIndex >= 0 ? filteredItems[activeIndex] : null;
  const isOpen = Boolean(activeItem);

  const getFilterKey = useCallback((filter) => filter, []);
  const handleSelectFilter = useCallback((filter) => {
    setActiveFilter(filter);
  }, []);
  const { registerTabRef, handleTabKeyDown } = useRovingTabList({
    items: GALLERY.filters,
    getKey: getFilterKey,
    onSelect: handleSelectFilter,
  });

  const activeFilterIndex = Math.max(0, GALLERY.filters.indexOf(activeFilter));
  const filterAnnouncement = `Active gallery filter: ${activeFilter}. Showing ${filteredItems.length} ${
    filteredItems.length === 1 ? 'photo' : 'photos'
  }.`;
  const viewerAnnouncement =
    isOpen && activeItem
      ? `Image ${activeIndex + 1} of ${filteredItems.length}: ${activeItem.title}.${
          zoom > 1 ? ` Zoomed ${zoom.toFixed(1).replace(/\.0$/, '')}x.` : ''
        }`
      : '';

  const registerRef = useCallback((id, el) => {
    if (el) triggerRefs.current[id] = el;
  }, []);

  // GSAP ScrollTrigger: gentle inside-frame image parallax + one-time upward tile reveal
  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl || reducedMotion) return;

    const ctx = gsap.context(() => {
      const tiles = gsap.utils.toArray('.gallery-reveal', gridEl);
      const gridRect = gridEl.getBoundingClientRect();
      const alreadyInView = hasRevealedRef.current || gridRect.top < window.innerHeight * 0.96;

      if (!alreadyInView) {
        gsap.fromTo(
          tiles,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: gridEl,
              start: 'top 94%',
              once: true,
              onEnter: () => {
                hasRevealedRef.current = true;
              },
            },
          }
        );
      } else {
        hasRevealedRef.current = true;
        gsap.set(tiles, { opacity: 1, y: 0 });
      }

      tiles.forEach((tile) => {
        const parallaxEl = tile.querySelector('.gallery-parallax');
        if (parallaxEl) {
          gsap.fromTo(
            parallaxEl,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: tile,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }
      });
    }, gridRef);

    return () => ctx.revert();
  }, [activeFilter, reducedMotion]);

  const goPrev = useCallback(() => {
    if (filteredItems.length === 0) return;
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActiveId((prevId) => {
      const idx = filteredItems.findIndex((i) => i.id === prevId);
      const nextIdx = (idx - 1 + filteredItems.length) % filteredItems.length;
      return filteredItems[nextIdx].id;
    });
  }, [filteredItems]);

  const goNext = useCallback(() => {
    if (filteredItems.length === 0) return;
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActiveId((prevId) => {
      const idx = filteredItems.findIndex((i) => i.id === prevId);
      const nextIdx = (idx + 1) % filteredItems.length;
      return filteredItems[nextIdx].id;
    });
  }, [filteredItems]);

  const closeViewer = useCallback(({ restoreFocus = true } = {}) => {
    const returnId = lastOpenedIdRef.current;
    setActiveId(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (restoreFocus && returnId) {
      window.setTimeout(() => {
        triggerRefs.current[returnId]?.focus();
      }, 30);
    }
  }, []);

  const openViewer = (id) => {
    lastOpenedIdRef.current = id;
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setActiveId(id);
  };

  const handleEscapeClose = useCallback(() => {
    closeViewer({ restoreFocus: true });
  }, [closeViewer]);

  useEscapeKey(isOpen, handleEscapeClose);

  // Lock background scroll, handle keyboard arrows / Tab inside dialog without Escape conflict
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 40);

    const onKeyDown = (e) => {
      if (e.defaultPrevented) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, goNext, goPrev]);

  const handleSeeHowItsMade = () => {
    if (!activeItem) return;
    const targetStage = activeItem.stageIndex ?? 0;
    closeViewer({ restoreFocus: false });
    window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent('united:jump-stage', { detail: { stageIndex: targetStage } })
      );
    }, 60);
  };

  const toggleZoom = () => {
    setZoom((z) => {
      const next = z > 1 ? 1 : 2;
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const getTouchDistance = (t1, t2) =>
    Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

  const handleStageTouchStart = (e) => {
    if (e.touches.length === 2) {
      pinchStartDistRef.current = getTouchDistance(e.touches[0], e.touches[1]);
      pinchStartZoomRef.current = zoom;
      touchStartRef.current = null;
      return;
    }
    if (e.touches.length === 1) {
      if (zoom > 1) {
        dragStartRef.current = {
          x: e.touches[0].clientX - pan.x,
          y: e.touches[0].clientY - pan.y,
        };
      } else {
        touchStartRef.current = e.touches[0].clientX;
      }
    }
  };

  const handleStageTouchMove = (e) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const nextZoom = Math.min(
        3,
        Math.max(1, pinchStartZoomRef.current * (dist / pinchStartDistRef.current))
      );
      setZoom(nextZoom);
      if (nextZoom <= 1.02) setPan({ x: 0, y: 0 });
      return;
    }
    if (e.touches.length === 1 && zoom > 1 && dragStartRef.current) {
      setPan({
        x: Math.max(-220, Math.min(220, e.touches[0].clientX - dragStartRef.current.x)),
        y: Math.max(-180, Math.min(180, e.touches[0].clientY - dragStartRef.current.y)),
      });
    }
  };

  const handleStageTouchEnd = (e) => {
    if (e.touches.length < 2) {
      pinchStartDistRef.current = null;
    }
    dragStartRef.current = null;
    if (zoom <= 1.05 && touchStartRef.current !== null && e.changedTouches.length === 1) {
      const delta = e.changedTouches[0].clientX - touchStartRef.current;
      if (Math.abs(delta) > 45) {
        if (delta < 0) goNext();
        else goPrev();
      }
    }
    touchStartRef.current = null;
  };

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <section
        id="gallery"
        ref={sectionRef}
        aria-label={GALLERY.heading}
        className="border-t border-crema/10 bg-espresso px-4 py-24 sm:px-6 lg:px-10"
      >
        <LiveAnnouncement id="gallery-filter-live" message={filterAnnouncement} />
        <div className="mx-auto max-w-7xl">
          {/* Left-aligned sentence-case heading + Filter chips */}
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h2 className="font-display text-4xl font-medium tracking-tight text-cream sm:text-5xl lg:text-6xl">
                {GALLERY.heading}
              </h2>
              <p className="mt-3 max-w-xl text-sm text-cream/75 sm:text-base">
                {GALLERY.subtitle}
              </p>
            </div>

            {/* Filter Chips */}
            <div
              role="tablist"
              aria-label="Filter gallery by stage"
              className="flex flex-wrap gap-2"
            >
              {GALLERY.filters.map((filter, idx) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    ref={(el) => registerTabRef(filter, el)}
                    id={`gallery-filter-tab-${idx}`}
                    type="button"
                    role="tab"
                    tabIndex={isActive ? 0 : -1}
                    aria-selected={isActive}
                    aria-controls="gallery-bento-grid"
                    onClick={() => setActiveFilter(filter)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`touch-target relative rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-editorial ${
                      reducedMotion ? '' : 'transition-colors'
                    } ${
                      isActive
                        ? 'text-espresso'
                        : 'border border-crema/20 bg-roast/60 text-cream/80 hover:border-crema/50 hover:text-cream'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="gallery-filter-pill"
                        transition={{
                          duration: reducedMotion ? 0 : 0.35,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute inset-0 rounded-full bg-crema shadow-glow"
                      />
                    )}
                    <span className="relative z-10">{filter}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editorial 12-column Bento Grid (16px gaps, no empty holes) */}
          <LayoutGroup id="united-gallery-bento">
            <div
              id="gallery-bento-grid"
              ref={gridRef}
              role="tabpanel"
              aria-labelledby={`gallery-filter-tab-${activeFilterIndex}`}
              className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 md:auto-rows-[240px] lg:grid-cols-12 lg:grid-flow-dense lg:auto-rows-[210px]"
            >
              {filteredItems.map((item) => (
                <BentoTile
                  key={item.id}
                  item={item}
                  gridClass={getBentoGridClasses(
                    item.id,
                    activeFilter,
                    filteredItems.length
                  )}
                  canHover={canHover}
                  reducedMotion={reducedMotion}
                  isDimmed={hoveredId !== null && hoveredId !== item.id}
                  onHoverChange={setHoveredId}
                  onOpen={openViewer}
                  registerRef={registerRef}
                />
              ))}
            </div>

        {/* Fullscreen Shared-Layout Viewer */}
        <AnimatePresence>
          {isOpen && activeItem && (
            <motion.div
              key="gallery-viewer"
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={`${activeItem.title} — Image ${activeIndex + 1} of ${filteredItems.length}`}
              data-lenis-prevent
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.25 }}
              className="fixed inset-0 z-[90] flex flex-col justify-between bg-espresso/95 p-4 backdrop-blur-xl sm:p-6 lg:p-8"
            >
              <LiveAnnouncement id="gallery-viewer-live" message={viewerAnnouncement} />
              {/* Top Bar: Position + Zoom + Close */}
              <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
                <p className="text-xs font-semibold uppercase tracking-editorial text-crema">
                  {activeIndex + 1} of {filteredItems.length}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleZoom}
                    aria-label={zoom > 1 ? 'Zoom out' : 'Zoom in'}
                    className="touch-target inline-flex items-center justify-center rounded-full border border-crema/30 bg-roast/85 px-3.5 text-xs font-semibold uppercase tracking-editorial text-cream transition hover:border-crema hover:text-crema"
                  >
                    {zoom > 1 ? (
                      <>
                        <ZoomOut className="mr-1.5 h-4 w-4" />
                        1×
                      </>
                    ) : (
                      <>
                        <ZoomIn className="mr-1.5 h-4 w-4" />
                        Zoom
                      </>
                    )}
                  </button>

                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={() => closeViewer({ restoreFocus: true })}
                    aria-label="Close fullscreen viewer"
                    className="touch-target inline-flex items-center justify-center rounded-full border border-crema/30 bg-roast/90 p-2.5 text-cream transition hover:border-crema hover:text-crema"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Center Stage: Shared-Layout Image + Prev/Next */}
              <div
                onTouchStart={handleStageTouchStart}
                onTouchMove={handleStageTouchMove}
                onTouchEnd={handleStageTouchEnd}
                className="relative mx-auto my-auto flex w-full max-w-6xl flex-1 items-center justify-center overflow-hidden py-4"
              >
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous image"
                  className="touch-target absolute left-0 z-20 inline-flex items-center justify-center rounded-full border border-crema/30 bg-roast/85 p-3 text-cream transition hover:border-crema hover:text-crema sm:left-2"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <motion.div
                  layoutId={reducedMotion ? undefined : `gallery-card-${activeItem.id}`}
                  transition={{ duration: reducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
                  onClick={toggleZoom}
                  className={`relative flex max-h-[60vh] max-w-[82vw] items-center justify-center overflow-hidden rounded-2xl border border-crema/20 bg-roast shadow-glass sm:max-w-4xl ${
                    zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
                  }`}
                >
                  <img
                    src={RESPONSIVE_IMAGES[activeItem.id].w1200}
                    alt={activeItem.alt}
                    width={activeItem.width}
                    height={activeItem.height}
                    style={{
                      transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                      transition:
                        dragStartRef.current || reducedMotion
                          ? 'none'
                          : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className="max-h-[60vh] w-auto select-none object-contain will-change-transform"
                  />
                </motion.div>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next image"
                  className="touch-target absolute right-0 z-20 inline-flex items-center justify-center rounded-full border border-crema/30 bg-roast/85 p-3 text-cream transition hover:border-crema hover:text-crema sm:right-2"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Bottom Bar: Details + "See how it's made" + Thumbnail Strip */}
              <div className="mx-auto w-full max-w-5xl space-y-4">
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <h3 className="font-display text-2xl font-medium text-cream sm:text-3xl">
                      {activeItem.title}
                    </h3>
                    <p className="mt-1 max-w-xl text-xs leading-relaxed text-cream/75 sm:text-sm">
                      {activeItem.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSeeHowItsMade}
                    className="touch-target inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-crema px-5 py-2.5 text-xs font-semibold uppercase tracking-editorial text-espresso shadow-glow transition hover:bg-cream"
                  >
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    See how it&apos;s made
                  </button>
                </div>

                {/* Thumbnail Strip */}
                <div
                  role="list"
                  aria-label="Gallery thumbnails"
                  className="flex items-center gap-2.5 overflow-x-auto pb-1"
                >
                  {filteredItems.map((thumb) => {
                    const selected = thumb.id === activeItem.id;
                    return (
                      <button
                        key={thumb.id}
                        type="button"
                        onClick={() => {
                          setZoom(1);
                          setPan({ x: 0, y: 0 });
                          setActiveId(thumb.id);
                        }}
                        aria-label={`View ${thumb.title}`}
                        aria-current={selected ? 'true' : undefined}
                        className={`touch-target relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border transition ${
                          selected
                            ? 'border-crema ring-2 ring-crema/60'
                            : 'border-crema/20 opacity-55 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={RESPONSIVE_IMAGES[thumb.id].w480}
                          alt={thumb.title}
                          width={thumb.width}
                          height={thumb.height}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
          </LayoutGroup>
        </div>
      </section>
    </MotionConfig>
  );
}
