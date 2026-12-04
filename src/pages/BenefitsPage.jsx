import { useEffect } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Brain,
  Coffee,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { BUSINESS, COFFEE_BENEFITS } from '../data/content';
import { withBase } from '../utils/paths';

const PILLAR_ICONS = {
  antioxidants: ShieldCheck,
  focus: Brain,
  movement: Activity,
  micronutrients: Sparkles,
  metabolic: HeartPulse,
  ritual: Sun,
};

export function BenefitsPage({ onNavigate, onExploreProcess }) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = `Benefits of Coffee | ${BUSINESS.brand}`;
    return () => {
      document.title = prevTitle;
    };
  }, []);

  return (
    <main className="relative overflow-hidden bg-espresso px-4 pb-24 pt-28 sm:px-6 sm:pt-32 lg:px-10">
      {/* Warm ambient studio glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-20 h-[480px] w-[480px] rounded-full bg-caramel/15 blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Breadcrumb */}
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
          <span>Benefits of Coffee</span>
        </div>

        {/* Hero Heading */}
        <div className="mt-8 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
            {COFFEE_BENEFITS.eyebrow}
          </p>
          <h1 className="mt-4 font-display text-5xl font-medium leading-[0.98] text-cream sm:text-6xl lg:text-7xl">
            {COFFEE_BENEFITS.heading}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-cream/80 sm:text-lg">
            {COFFEE_BENEFITS.subtitle}
          </p>
        </div>

        {/* Key Highlights Strip */}
        <dl className="mt-10 grid gap-4 sm:grid-cols-3">
          {COFFEE_BENEFITS.highlights.map((item) => (
            <div
              key={item.label}
              className="glass-panel rounded-2xl p-5 shadow-glass"
            >
              <dt className="text-[11px] font-semibold uppercase tracking-editorial text-crema">
                {item.label}
              </dt>
              <dd className="mt-2 font-display text-2xl font-medium text-cream">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* 6 Pillars Grid */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {COFFEE_BENEFITS.pillars.map((pillar) => {
            const Icon = PILLAR_ICONS[pillar.id] || Coffee;
            return (
              <article
                key={pillar.id}
                className="glass-panel flex flex-col justify-between rounded-3xl p-6 shadow-glass transition hover:border-crema/40 sm:p-7"
              >
                <div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-crema/30 bg-roast text-crema">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-5 font-display text-3xl font-medium leading-tight text-cream">
                    {pillar.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-cream/85">
                    {pillar.summary}
                  </p>
                </div>
                <p className="mt-5 border-t border-crema/10 pt-4 text-xs leading-relaxed text-cream/65">
                  {pillar.detail}
                </p>
              </article>
            );
          })}
        </div>

        {/* Cream Editorial Craft Callout */}
        <section
          aria-label={COFFEE_BENEFITS.craftNote.heading}
          className="mt-16 rounded-3xl bg-cream p-8 text-espresso shadow-glass sm:p-12"
        >
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-widePlus text-caramel">
                Craft & Purity
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-espresso sm:text-4xl">
                {COFFEE_BENEFITS.craftNote.heading}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-roast/85 sm:text-base">
                {COFFEE_BENEFITS.craftNote.body}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <button
                type="button"
                onClick={onExploreProcess}
                className="touch-target inline-flex items-center justify-center gap-2 rounded-full bg-espresso px-6 py-3.5 text-xs font-semibold uppercase tracking-editorial text-cream transition hover:bg-cocoa"
              >
                Explore the Process
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <a
                href={withBase('/flavors')}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/flavors');
                }}
                className="touch-target inline-flex items-center justify-center rounded-full border border-espresso/30 px-6 py-3.5 text-xs font-semibold uppercase tracking-editorial text-espresso transition hover:border-espresso"
              >
                Seasonal Flavors
              </a>
            </div>
          </div>
        </section>

        {/* Responsible Moderation Note */}
        <p className="mt-10 rounded-2xl border border-crema/15 bg-roast/50 px-5 py-4 text-xs leading-relaxed text-cream/70">
          {COFFEE_BENEFITS.moderationNote}
        </p>
      </div>
    </main>
  );
}
