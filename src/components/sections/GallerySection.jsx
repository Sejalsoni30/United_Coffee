import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GALLERY } from '../../data/content';

import gal1 from '../../assets/gallery/gal-1.jpg';
import gal2 from '../../assets/gallery/gal-2.jpg';
import gal3 from '../../assets/gallery/gal-3.jpg';
import gal4 from '../../assets/gallery/gal-4.jpg';
import gal5 from '../../assets/gallery/gal-5.jpg';
import gal6 from '../../assets/gallery/gal-6.jpg';

const IMAGE_MAP = {
  'gal-1': gal1,
  'gal-2': gal2,
  'gal-3': gal3,
  'gal-4': gal4,
  'gal-5': gal5,
  'gal-6': gal6,
};

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState(null);
  const triggerRefs = useRef([]);
  const closeBtnRef = useRef(null);
  const touchStartX = useRef(null);

  const items = GALLERY.items;
  const isOpen = activeIndex !== null;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        const prevIdx = activeIndex;
        setActiveIndex(null);
        triggerRefs.current[prevIdx]?.focus();
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((idx) => (idx + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((idx) => (idx - 1 + items.length) % items.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, items.length]);

  const closeLightbox = () => {
    const prevIdx = activeIndex;
    setActiveIndex(null);
    window.setTimeout(() => {
      if (prevIdx !== null) triggerRefs.current[prevIdx]?.focus();
    }, 10);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 45) {
      if (delta < 0) setActiveIndex((idx) => (idx + 1) % items.length);
      else setActiveIndex((idx) => (idx - 1 + items.length) % items.length);
    }
    touchStartX.current = null;
  };

  return (
    <section
      id="gallery"
      aria-label={GALLERY.heading}
      className="border-t border-crema/10 bg-espresso px-4 py-24 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
            {GALLERY.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold text-cream sm:text-5xl lg:text-6xl">
            {GALLERY.heading}
          </h2>
          <p className="mt-4 text-sm text-cream/75 sm:text-base">
            {GALLERY.subtitle}
          </p>
        </div>

        {/* Editorial Grid */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => {
                triggerRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Open gallery image: ${item.title}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-3xl border border-crema/15 bg-roast text-left shadow-glass"
            >
              <img
                src={IMAGE_MAP[item.id]}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/15 to-transparent opacity-80 transition group-hover:opacity-95" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[11px] uppercase tracking-editorial text-crema">
                  0{idx + 1}
                </p>
                <p className="mt-1 font-display text-2xl text-cream">
                  {item.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Accessible Keyboard & Touch-Swipe Lightbox */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={items[activeIndex].title}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-espresso/95 p-4 backdrop-blur-xl sm:p-8"
        >
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeLightbox}
            aria-label="Close gallery lightbox"
            className="touch-target fixed right-4 top-4 z-10 inline-flex items-center justify-center rounded-full border border-crema/30 bg-roast/90 p-3 text-cream transition hover:border-crema hover:text-crema sm:right-8 sm:top-8"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveIndex((idx) => (idx - 1 + items.length) % items.length)
            }
            aria-label="Previous image"
            className="touch-target fixed left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-crema/30 bg-roast/85 p-3 text-cream transition hover:border-crema sm:left-8"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="mx-auto flex max-h-[85vh] max-w-4xl flex-col items-center">
            <img
              src={IMAGE_MAP[items[activeIndex].id]}
              alt={items[activeIndex].alt}
              className="max-h-[70vh] w-auto rounded-2xl border border-crema/20 object-contain shadow-glass"
            />
            <div className="mt-4 text-center">
              <p className="font-display text-2xl text-cream">
                {items[activeIndex].title}
              </p>
              <p className="mt-1 text-xs text-cream/70">
                {activeIndex + 1} / {items.length} — Use arrow keys or swipe
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveIndex((idx) => (idx + 1) % items.length)}
            aria-label="Next image"
            className="touch-target fixed right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-crema/30 bg-roast/85 p-3 text-cream transition hover:border-crema sm:right-8"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
