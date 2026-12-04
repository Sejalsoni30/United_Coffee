import { BUSINESS } from '../../data/content';

export function StructuredData() {
  // Emit LocalBusiness schema populated strictly with real, non-empty business fields
  const schema = {
    '@context': 'https://schema.org',
    '@type': BUSINESS.address ? 'CafeOrCoffeeShop' : 'Organization',
    name: BUSINESS.brand,
    description: BUSINESS.tagline,
  };

  if (BUSINESS.domain) {
    schema.url = BUSINESS.domain.startsWith('http')
      ? BUSINESS.domain
      : `https://${BUSINESS.domain}`;
  }
  if (BUSINESS.email) schema.email = BUSINESS.email;
  if (BUSINESS.phone) schema.telephone = BUSINESS.phone;
  if (BUSINESS.address) {
    schema.address = {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.address,
    };
  }
  if (BUSINESS.openingHours) schema.openingHours = BUSINESS.openingHours;
  if (BUSINESS.googleMapsUrl) schema.hasMap = BUSINESS.googleMapsUrl;

  const sameAs = [
    BUSINESS.socials.instagram,
    BUSINESS.socials.facebook,
    BUSINESS.socials.x,
  ].filter(Boolean);
  if (sameAs.length > 0) schema.sameAs = sameAs;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
