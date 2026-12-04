import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Coffee,
  Flame,
  Sparkles,
  Thermometer,
} from 'lucide-react';
import {
  BUSINESS,
  SEASONAL_FLAVORS,
  findFlavorBySlug,
  getAllFlavorsFlat,
} from '../data/content';
import { withBase } from '../utils/paths';

export function FlavorPage({
  slug = '',
  seasonId = '',
  onNavigate,
  onTryInBrewBar,
}) {
  const allFlavors = getAllFlavorsFlat();
  const flavorLookup = slug ? findFlavorBySlug(slug) : null;
  const activeSeason = flavorLookup
    ? flavorLookup.seasonGroup
    : SEASONAL_FLAVORS.find((s) => s.id === seasonId) || null;

  useEffect(() => {
    const prevTitle = document.title;
    if (flavorLookup) {
      document.title = `${flavorLookup.flavor.name} — ${flavorLookup.seasonGroup.season} | ${BUSINESS.brand}`;
    } else if (activeSeason) {
      document.title = `${activeSeason.season} Flavors | ${BUSINESS.brand}`;
    } else {
      document.title = `Seasonal Coffee Flavors | ${BUSINESS.brand}`;
    }
    return () => {
      document.title = prevTitle;
    };
  }, [flavorLookup, activeSeason]);

  // Mode 1: Single dynamic flavor detail page (/flavors/:slug)
  if (flavorLookup) {
    const { flavor, seasonGroup } = flavorLookup;
    const flatIdx = allFlavors.findIndex((item) => item.slug === flavor.slug);
    const prevFlavor =
      allFlavors[(flatIdx - 1 + allFlavors.length) % allFlavors.length];
    const nextFlavor = allFlavors[(flatIdx + 1) % allFlavors.length];

    return (
      <main className="relative overflow-hidden bg-espresso px-4 pb-24 pt-28 sm:px-6 sm:pt-32 lg:px-10">
        {/* Subtle seasonal radial aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-16 h-[460px] w-[460px] rounded-full blur-[140px]"
          style={{ backgroundColor: `${seasonGroup.accent}24` }}
        />

        <div className="relative z-10 mx-auto max-w-6xl">
          {/* Top Breadcrumb & Season Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-editorial text-cream/65">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="touch-target inline-flex items-center gap-1.5 text-crema transition hover:text-cream"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Home
              </button>
              <span aria-hidden="true">/</span>
              <a
                href={withBase('/flavors')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/flavors');
                }}
                className="touch-target inline-flex items-center hover:text-crema"
              >
                Flavors
              </a>
              <span aria-hidden="true">/</span>
              <a
                href={withBase(`/seasons/${seasonGroup.id}`)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/seasons/${seasonGroup.id}`);
                }}
                className="touch-target inline-flex items-center hover:text-crema"
              >
                {seasonGroup.season}
              </a>
            </div>

            <div
              role="navigation"
              aria-label="Browse seasons"
              className="flex flex-wrap gap-1.5"
            >
              {SEASONAL_FLAVORS.map((s) => {
                const active = s.id === seasonGroup.id;
                return (
                  <a
                    key={s.id}
                    href={withBase(`/seasons/${s.id}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/seasons/${s.id}`);
                    }}
                    className={`touch-target inline-flex items-center rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-editorial transition ${
                      active
                        ? 'bg-crema text-espresso'
                        : 'border border-crema/20 bg-roast/70 text-cream/75 hover:border-crema/50 hover:text-cream'
                    }`}
                  >
                    {s.season}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Main Dynamic Flavor Showcase */}
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
                {seasonGroup.season} Collection · {seasonGroup.subtitle}
              </p>
              <h1 className="mt-4 font-display text-4xl font-medium leading-[0.98] text-cream sm:text-6xl lg:text-7xl">
                {flavor.name}
              </h1>
              <p className="mt-5 font-display text-2xl italic text-crema/90 sm:text-3xl">
                {flavor.tagline}
              </p>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-cream/80">
                {flavor.description}
              </p>

              {/* Tasting Notes */}
              <div className="mt-8">
                <p className="text-xs font-semibold uppercase tracking-editorial text-cream/55">
                  Tasting Notes
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {flavor.tastingNotes.map((note) => (
                    <span
                      key={note}
                      className="rounded-full border border-crema/30 bg-roast/80 px-4 py-2 text-xs font-medium tracking-wide text-crema"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-10 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onTryInBrewBar?.(flavor.recommendedDrinkId)}
                  className="touch-target inline-flex items-center justify-center gap-2 rounded-full bg-crema px-7 py-3.5 text-xs font-semibold uppercase tracking-editorial text-espresso shadow-glow transition hover:bg-cream"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Try {flavor.brewPairing} in Brew Bar
                </button>

                <a
                  href={withBase(`/seasons/${seasonGroup.id}`)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/seasons/${seasonGroup.id}`);
                  }}
                  className="touch-target inline-flex items-center justify-center rounded-full border border-crema/35 bg-roast/70 px-6 py-3.5 text-xs font-semibold uppercase tracking-editorial text-cream transition hover:border-crema"
                >
                  All {seasonGroup.season} Flavors
                </a>
              </div>
            </div>

            {/* Right Specs Card + Sibling Flavors */}
            <div className="space-y-6 lg:col-span-5">
              <div className="glass-panel rounded-3xl p-6 shadow-glass sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
                  Cup Profile
                </p>
                <dl className="mt-6 space-y-5">
                  <div className="flex items-start gap-3.5 border-b border-crema/10 pb-4">
                    <Flame className="mt-0.5 h-4 w-4 shrink-0 text-crema" />
                    <div>
                      <dt className="text-[11px] uppercase tracking-editorial text-cream/55">
                        Roast Profile
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-cream">
                        {flavor.roastProfile}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5 border-b border-crema/10 pb-4">
                    <Thermometer className="mt-0.5 h-4 w-4 shrink-0 text-crema" />
                    <div>
                      <dt className="text-[11px] uppercase tracking-editorial text-cream/55">
                        Serving Style
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-cream">
                        {flavor.servingStyle}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <Coffee className="mt-0.5 h-4 w-4 shrink-0 text-crema" />
                    <div>
                      <dt className="text-[11px] uppercase tracking-editorial text-cream/55">
                        Recommended Preparation
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-crema">
                        {flavor.brewPairing}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              {/* Other flavors in this season */}
              <div className="glass-panel rounded-3xl p-6 shadow-glass">
                <p className="text-xs font-semibold uppercase tracking-editorial text-crema">
                  More in {seasonGroup.season}
                </p>
                <div className="mt-4 space-y-2">
                  {seasonGroup.flavors.map((item) => {
                    const current = item.slug === flavor.slug;
                    return (
                      <a
                        key={item.slug}
                        href={withBase(`/flavors/${item.slug}`)}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/flavors/${item.slug}`);
                        }}
                        aria-current={current ? 'page' : undefined}
                        className={`touch-target flex items-center justify-between rounded-2xl border px-4 py-3 text-sm transition ${
                          current
                            ? 'border-crema bg-crema/15 text-crema'
                            : 'border-crema/10 bg-espresso/60 text-cream/80 hover:border-crema/40 hover:text-cream'
                        }`}
                      >
                        <span className="font-medium">{item.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Previous / Next Flavor Navigation */}
          <div className="mt-14 grid gap-4 border-t border-crema/15 pt-8 sm:grid-cols-2">
            <a
              href={withBase(`/flavors/${prevFlavor.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/flavors/${prevFlavor.slug}`);
              }}
              className="touch-target glass-panel group flex items-center justify-between rounded-2xl p-5 transition hover:border-crema/45"
            >
              <div>
                <p className="text-[11px] uppercase tracking-editorial text-cream/55">
                  Previous · {prevFlavor.seasonGroup.season}
                </p>
                <p className="mt-1 font-display text-2xl text-cream group-hover:text-crema">
                  {prevFlavor.name}
                </p>
              </div>
              <ArrowLeft className="h-4 w-4 text-crema" />
            </a>

            <a
              href={withBase(`/flavors/${nextFlavor.slug}`)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/flavors/${nextFlavor.slug}`);
              }}
              className="touch-target glass-panel group flex items-center justify-between rounded-2xl p-5 text-right transition hover:border-crema/45"
            >
              <ArrowRight className="h-4 w-4 text-crema" />
              <div className="ml-auto">
                <p className="text-[11px] uppercase tracking-editorial text-cream/55">
                  Next · {nextFlavor.seasonGroup.season}
                </p>
                <p className="mt-1 font-display text-2xl text-cream group-hover:text-crema">
                  {nextFlavor.name}
                </p>
              </div>
            </a>
          </div>
        </div>
      </main>
    );
  }

  // Mode 2: Season collection or all-seasons index (/seasons/:id or /flavors)
  const seasonsToDisplay = activeSeason ? [activeSeason] : SEASONAL_FLAVORS;

  return (
    <main className="min-h-[80vh] bg-espresso px-4 pb-24 pt-28 sm:px-6 sm:pt-32 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="touch-target inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-editorial text-crema transition hover:text-cream"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </button>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
              Seasonal Menu Notes
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium text-cream sm:text-5xl lg:text-6xl">
              {activeSeason
                ? `${activeSeason.season} coffee flavors`
                : 'Seasonal coffee flavors'}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cream/75 sm:text-base">
              {activeSeason
                ? activeSeason.description
                : 'Explore flavor infusions tailored to each season — select any profile to inspect tasting notes and brew pairing.'}
            </p>
          </div>

          <div
            role="navigation"
            aria-label="Filter by season"
            className="flex flex-wrap gap-2"
          >
            <a
              href={withBase('/flavors')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/flavors');
              }}
              className={`touch-target inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-editorial transition ${
                !activeSeason
                  ? 'bg-crema text-espresso'
                  : 'border border-crema/25 bg-roast/70 text-cream/80 hover:border-crema'
              }`}
            >
              All Seasons
            </a>
            {SEASONAL_FLAVORS.map((s) => {
              const selected = activeSeason?.id === s.id;
              return (
                <a
                  key={s.id}
                  href={withBase(`/seasons/${s.id}`)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/seasons/${s.id}`);
                  }}
                  className={`touch-target inline-flex items-center rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-editorial transition ${
                    selected
                      ? 'bg-crema text-espresso'
                      : 'border border-crema/25 bg-roast/70 text-cream/80 hover:border-crema'
                  }`}
                >
                  {s.season}
                </a>
              );
            })}
          </div>
        </div>

        <div className="mt-14 space-y-16">
          {seasonsToDisplay.map((group) => (
            <section key={group.id} aria-label={`${group.season} flavors`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-crema/15 pb-4">
                <div>
                  <h2 className="font-display text-3xl text-cream sm:text-4xl">
                    {group.season}
                  </h2>
                  <p className="mt-1 text-xs uppercase tracking-editorial text-crema">
                    {group.subtitle}
                  </p>
                </div>
                <p className="max-w-md text-xs text-cream/70 sm:text-sm">
                  {group.description}
                </p>
              </div>

              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {group.flavors.map((flavor) => (
                  <a
                    key={flavor.slug}
                    href={withBase(`/flavors/${flavor.slug}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/flavors/${flavor.slug}`);
                    }}
                    className="glass-panel group flex flex-col justify-between rounded-3xl p-6 shadow-glass transition hover:border-crema/45"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] uppercase tracking-editorial text-crema">
                        <span>{flavor.roastProfile}</span>
                        <span>{flavor.servingStyle}</span>
                      </div>
                      <h3 className="mt-3 font-display text-3xl text-cream transition group-hover:text-crema">
                        {flavor.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-cream/75">
                        {flavor.tagline}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-crema/10 pt-4 text-xs uppercase tracking-editorial text-crema">
                      <span>{flavor.brewPairing}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </a>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
