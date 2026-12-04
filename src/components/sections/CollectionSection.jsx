import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BUSINESS, COLLECTION } from '../../data/content';

function TiltProductCard({ product }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 11, ry: px * 11 });
  };

  const handleLeave = () => setTilt({ rx: 0, ry: 0 });

  const actionHref =
    product.orderUrl ||
    BUSINESS.orderingUrl ||
    (BUSINESS.whatsapp
      ? `https://wa.me/${BUSINESS.whatsapp.replace(/[^\d]/g, '')}?text=${encodeURIComponent(
          `Hello ${BUSINESS.brand}, I'd like to inquire about ${product.name}.`
        )}`
      : '#contact');

  const isExternal = actionHref.startsWith('http');

  return (
    <article
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className="glass-panel group flex flex-col justify-between rounded-3xl p-6 shadow-glass"
    >
      <div>
        <div className="flex items-center justify-between text-xs uppercase tracking-editorial text-crema">
          <span>{product.origin}</span>
          <span>{product.roast}</span>
        </div>

        <h3 className="mt-3 font-display text-3xl font-semibold text-cream">
          {product.name}
        </h3>

        {product.tastingNotes && (
          <p className="mt-3 text-sm leading-relaxed text-cream/80">
            {product.tastingNotes}
          </p>
        )}
      </div>

      <div className="mt-6 border-t border-crema/15 pt-4">
        <div className="flex items-baseline justify-between">
          {product.weight && (
            <span className="text-xs uppercase tracking-editorial text-cream/60">
              {product.weight}
            </span>
          )}
          {product.price && BUSINESS.currency && (
            <span className="font-display text-2xl font-semibold text-crema">
              {BUSINESS.currency} {product.price}
            </span>
          )}
        </div>

        <a
          href={actionHref}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="touch-target mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-crema/40 bg-roast/80 px-5 py-3 text-xs font-semibold uppercase tracking-editorial text-crema transition group-hover:border-crema group-hover:bg-crema group-hover:text-espresso"
        >
          <span>{isExternal ? 'Order Roast' : 'Inquire'}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

export function CollectionSection() {
  // Section 0 rule: hide product catalog until real products are supplied
  if (!COLLECTION.products || COLLECTION.products.length === 0) {
    return null;
  }

  return (
    <section
      id="collection"
      aria-label={COLLECTION.heading}
      className="border-t border-crema/10 bg-espresso px-4 py-24 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
            {COLLECTION.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold text-cream sm:text-5xl">
            {COLLECTION.heading}
          </h2>
          <p className="mt-4 text-sm text-cream/75 sm:text-base">
            {COLLECTION.subtitle}
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {COLLECTION.products.map((product) => (
            <TiltProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
