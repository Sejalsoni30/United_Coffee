import { ArrowUpRight } from 'lucide-react';
import { BUSINESS, NAVIGATION } from '../../data/content';

export function Footer({ onNavigate }) {
  const hasSocials =
    Boolean(BUSINESS.socials.instagram) ||
    Boolean(BUSINESS.socials.facebook) ||
    Boolean(BUSINESS.socials.x);

  const hasContactDetails =
    Boolean(BUSINESS.email) ||
    Boolean(BUSINESS.phone) ||
    Boolean(BUSINESS.whatsapp) ||
    Boolean(BUSINESS.address) ||
    Boolean(BUSINESS.openingHours) ||
    Boolean(BUSINESS.googleMapsUrl);

  const handleAnchor = (e, href) => {
    e.preventDefault();
    onNavigate('/');
    window.setTimeout(() => {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <footer className="border-t border-crema/15 bg-espresso px-4 py-14 text-cream sm:px-6 lg:px-10">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-2xl font-semibold tracking-editorial text-cream">
            {BUSINESS.brand}
          </p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-cream/70">
            {BUSINESS.tagline}
          </p>
          {BUSINESS.businessType && (
            <p className="mt-3 text-xs uppercase tracking-editorial text-crema/80">
              {BUSINESS.businessType}
            </p>
          )}
        </div>

        <div className="md:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-editorial text-crema">
            Explore
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-y-2 text-sm text-cream/75">
            {NAVIGATION.links.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => handleAnchor(e, item.href)}
                  className="touch-target inline-flex items-center transition hover:text-crema"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {(hasContactDetails || hasSocials) && (
          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-editorial text-crema">
              Connect
            </p>
            <div className="mt-4 space-y-2 text-sm text-cream/75">
              {BUSINESS.address && <p>{BUSINESS.address}</p>}
              {BUSINESS.openingHours && <p>{BUSINESS.openingHours}</p>}
              {BUSINESS.email && (
                <p>
                  <a
                    href={`mailto:${BUSINESS.email}`}
                    className="touch-target inline-flex items-center hover:text-crema"
                  >
                    {BUSINESS.email}
                  </a>
                </p>
              )}
              {BUSINESS.phone && (
                <p>
                  <a
                    href={`tel:${BUSINESS.phone}`}
                    className="touch-target inline-flex items-center hover:text-crema"
                  >
                    {BUSINESS.phone}
                  </a>
                </p>
              )}
              {BUSINESS.googleMapsUrl && (
                <p>
                  <a
                    href={BUSINESS.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="touch-target inline-flex items-center gap-1 text-crema hover:underline"
                  >
                    Directions <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </p>
              )}
              {hasSocials && (
                <div className="flex flex-wrap gap-3 pt-2">
                  {BUSINESS.socials.instagram && (
                    <a
                      href={BUSINESS.socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="touch-target inline-flex items-center text-xs uppercase tracking-editorial text-cream/80 hover:text-crema"
                    >
                      Instagram
                    </a>
                  )}
                  {BUSINESS.socials.facebook && (
                    <a
                      href={BUSINESS.socials.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="touch-target inline-flex items-center text-xs uppercase tracking-editorial text-cream/80 hover:text-crema"
                    >
                      Facebook
                    </a>
                  )}
                  {BUSINESS.socials.x && (
                    <a
                      href={BUSINESS.socials.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="touch-target inline-flex items-center text-xs uppercase tracking-editorial text-cream/80 hover:text-crema"
                    >
                      X
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mx-auto mt-12 flex max-w-7xl flex-col items-start justify-between gap-4 border-t border-crema/10 pt-6 text-xs text-cream/55 sm:flex-row sm:items-center">
        <p>
          © {new Date().getFullYear()} {BUSINESS.brand}. All rights reserved.
        </p>
        <a
          href="/privacy"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/privacy');
          }}
          className="touch-target inline-flex items-center transition hover:text-crema"
        >
          Privacy Policy
        </a>
      </div>
    </footer>
  );
}
