import { ArrowLeft } from 'lucide-react';
import { BUSINESS } from '../data/content';

export function NotFoundPage({ onNavigate }) {
  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-editorial text-crema">
        404 — Page Not Found
      </p>
      <h1 className="mt-4 font-display text-5xl font-semibold text-cream sm:text-6xl">
        This cup is empty.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-cream/75">
        The page you requested does not exist on {BUSINESS.brand}. Return home to
        explore the coffee journey.
      </p>
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="touch-target mt-8 inline-flex items-center gap-2 rounded-full bg-crema px-7 py-3.5 text-xs font-semibold uppercase tracking-editorial text-espresso transition hover:bg-cream"
      >
        <ArrowLeft className="h-4 w-4" />
        Return Home
      </button>
    </main>
  );
}
