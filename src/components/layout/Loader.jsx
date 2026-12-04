import { useEffect, useRef, useState } from 'react';
import { BUSINESS } from '../../data/content';

export function Loader({ sceneReady = false, onReady }) {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const doneRef = useRef(false);
  const sceneReadyRef = useRef(sceneReady);
  const onReadyRef = useRef(onReady);
  sceneReadyRef.current = sceneReady;
  onReadyRef.current = onReady;

  useEffect(() => {
    const start = performance.now();
    const minDuration = 1850; // ~2s cup-filling intro before releasing Hero play
    let rafId = null;

    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      setProgress(100);
      setFading(true);
      onReadyRef.current?.();
      window.setTimeout(() => {
        setVisible(false);
      }, 320);
    };

    const tick = (now) => {
      const elapsed = now - start;
      const timeFrac = Math.min(1, elapsed / minDuration);
      const eased = 1 - Math.pow(1 - timeFrac, 2);
      const readyNow = sceneReadyRef.current || elapsed > 2600;
      const pct = readyNow ? Math.round(eased * 100) : Math.min(88, Math.round(eased * 88));

      setProgress(pct);
      if (timeFrac >= 1 && readyNow) {
        finish();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!visible) return null;

  const fillHeight = Math.max(0, Math.min(100, progress));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading ${BUSINESS.brand}, ${progress}%`}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-espresso transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center">
        <svg
          width="88"
          height="88"
          viewBox="0 0 88 88"
          fill="none"
          aria-hidden="true"
          className="drop-shadow-[0_12px_30px_rgba(0,0,0,0.6)]"
        >
          <defs>
            <clipPath id="cup-cavity">
              <path d="M22 28H60V48C60 59.0457 51.0457 68 40 68H42C30.9543 68 22 59.0457 22 48V28Z" />
            </clipPath>
            <linearGradient id="coffee-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2B878" />
              <stop offset="18%" stopColor="#C07A3E" />
              <stop offset="100%" stopColor="#23130B" />
            </linearGradient>
          </defs>

          <g clipPath="url(#cup-cavity)">
            <rect
              x="20"
              y={68 - (fillHeight / 100) * 40}
              width="44"
              height="44"
              fill="url(#coffee-fill)"
            />
          </g>

          <path
            d="M22 28H60V48C60 59.0457 51.0457 68 41 68C30.5066 68 22 59.4934 22 49V28Z"
            stroke="#E2B878"
            strokeOpacity="0.8"
            strokeWidth="1.75"
          />
          <path
            d="M60 33H65.5C69.6421 33 73 36.3579 73 40.5C73 44.6421 69.6421 48 65.5 48H60"
            stroke="#E2B878"
            strokeOpacity="0.8"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M15 73H67"
            stroke="#E2B878"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>

        <p className="mt-5 font-display text-lg tracking-editorial text-cream">
          {BUSINESS.brand}
        </p>
        <p className="mt-1.5 text-xs font-medium tabular-nums tracking-widest text-crema/75">
          {progress}%
        </p>
      </div>
    </div>
  );
}
