import { BUSINESS, STORY } from '../../data/content';

export function StorySection() {
  return (
    <section
      id="about"
      aria-label={STORY.heading}
      className="bg-cream px-4 py-24 text-espresso sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-5xl">
        <div className="grid items-start gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widePlus text-caramel">
              {STORY.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold text-espresso sm:text-5xl">
              {STORY.heading}
            </h2>
            {BUSINESS.businessType && (
              <p className="mt-3 text-xs font-semibold uppercase tracking-editorial text-cocoa/80">
                {BUSINESS.businessType}
              </p>
            )}
          </div>

          <div className="md:col-span-7">
            <blockquote className="font-display text-3xl italic leading-snug text-cocoa sm:text-4xl">
              {STORY.taglineQuote}
            </blockquote>

            {STORY.paragraphs && STORY.paragraphs.length > 0 && (
              <div className="mt-8 space-y-5 text-base leading-relaxed text-roast/85">
                {STORY.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
