import { TESTIMONIALS } from '../../data/content';

export function TestimonialsSection() {
  // Section 8 rule: omit completely unless real, permissioned reviews are supplied
  if (!TESTIMONIALS.reviews || TESTIMONIALS.reviews.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      aria-label={TESTIMONIALS.heading}
      className="border-t border-crema/10 bg-roast/30 px-4 py-24 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
            {TESTIMONIALS.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold text-cream sm:text-5xl">
            {TESTIMONIALS.heading}
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.reviews.map((review) => (
            <blockquote
              key={review.id}
              className="glass-panel flex flex-col justify-between rounded-3xl p-6 shadow-glass"
            >
              <p className="font-display text-xl italic leading-relaxed text-cream">
                “{review.quote}”
              </p>
              <footer className="mt-6 border-t border-crema/15 pt-4 text-xs uppercase tracking-editorial text-crema">
                {review.name}
                {review.role ? (
                  <span className="ml-2 text-cream/60">— {review.role}</span>
                ) : null}
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
