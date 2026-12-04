import { ArrowUpRight } from 'lucide-react';
import { BUSINESS, SEASONAL_FLAVORS } from '../../data/content';
import { withBase } from '../../utils/paths';

export function Footer({ currentPath = '/', onNavigate }) {
  const handleRoute = (e, path) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="border-t border-crema/15 bg-espresso px-4 py-14 text-cream sm:px-6 lg:px-10">
      {/* Dynamic Season-Wise Coffee Flavors */}
      {SEASONAL_FLAVORS && SEASONAL_FLAVORS.length > 0 && (
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-editorial text-crema">
              Seasonal Coffee Flavors
            </p>
            <a
              href={withBase('/flavors')}
              onClick={(e) => handleRoute(e, '/flavors')}
              className={`touch-target inline-flex items-center gap-1 text-xs uppercase tracking-editorial transition hover:text-crema ${
                currentPath === '/flavors' ? 'text-crema' : 'text-cream/70'
              }`}
            >
              View all seasons <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-8 lg:grid-cols-4">
            {SEASONAL_FLAVORS.map((group) => {
              const seasonPath = `/seasons/${group.id}`;
              return (
                <div key={group.id}>
                  <a
                    href={withBase(seasonPath)}
                    onClick={(e) => handleRoute(e, seasonPath)}
                    className={`touch-target inline-flex items-center font-display text-xl transition hover:text-crema ${
                      currentPath === seasonPath ? 'text-crema' : 'text-cream'
                    }`}
                  >
                    {group.season}
                  </a>
                  <p className="mt-0.5 text-[11px] uppercase tracking-editorial text-cream/45">
                    {group.subtitle}
                  </p>
                  <ul className="mt-3 space-y-1">
                    {group.flavors.map((flavor) => {
                      const flavorPath = `/flavors/${flavor.slug}`;
                      const isActive = currentPath === flavorPath;
                      return (
                        <li key={flavor.slug}>
                          <a
                            href={withBase(flavorPath)}
                            onClick={(e) => handleRoute(e, flavorPath)}
                            aria-current={isActive ? 'page' : undefined}
                            className={`touch-target inline-flex items-center text-sm transition hover:text-crema ${
                              isActive
                                ? 'font-medium text-crema underline underline-offset-4'
                                : 'text-cream/75'
                            }`}
                          >
                            {flavor.name}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mx-auto mt-10 flex max-w-7xl flex-col items-start justify-between gap-4 border-t border-crema/10 pt-6 text-xs text-cream/55 sm:flex-row sm:items-center">
        <p>
          © {new Date().getFullYear()} {BUSINESS.brand}. {BUSINESS.tagline}
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <a
            href={withBase('/benefits')}
            onClick={(e) => handleRoute(e, '/benefits')}
            className={`touch-target inline-flex items-center transition hover:text-crema ${
              currentPath === '/benefits' ? 'text-crema' : ''
            }`}
          >
            Benefits of Coffee
          </a>
          <a
            href={withBase('/privacy')}
            onClick={(e) => handleRoute(e, '/privacy')}
            className={`touch-target inline-flex items-center transition hover:text-crema ${
              currentPath === '/privacy' ? 'text-crema' : ''
            }`}
          >
            Privacy Policy
          </a>
        </div>
      </div>
    </footer>
  );
}
