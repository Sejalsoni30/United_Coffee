import { useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, AlertCircle, Mail, MapPin, Phone, Clock } from 'lucide-react';
import { BUSINESS, CONTACT } from '../../data/content';
import { isFirebaseConfigured } from '../../lib/firebase';

export function ContactSection() {
  const formLoadedAt = useRef(Date.now());
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: '',
    website: '', // honeypot trap
  });
  const [status, setStatus] = useState({ type: 'idle', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const hasInfo =
    Boolean(BUSINESS.email) ||
    Boolean(BUSINESS.phone) ||
    Boolean(BUSINESS.whatsapp) ||
    Boolean(BUSINESS.address) ||
    Boolean(BUSINESS.openingHours) ||
    Boolean(BUSINESS.googleMapsUrl);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'idle', text: '' });

    if (form.name.trim().length < 2) {
      setStatus({ type: 'error', text: 'Please enter your name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (form.message.trim().length < 10) {
      setStatus({
        type: 'error',
        text: 'Please share a brief message (at least 10 characters).',
      });
      return;
    }

    setSubmitting(true);
    const customEndpoint = import.meta.env.VITE_CONTACT_ENDPOINT;

    // Anti-spam honeypot & minimum interaction delay check
    if (form.website) {
      setStatus({ type: 'success', text: 'Thank you — your message has been delivered.' });
      setForm({ name: '', email: '', message: '', website: '' });
      setSubmitting(false);
      return;
    }
    if (Date.now() - formLoadedAt.current < 1200) {
      setStatus({ type: 'error', text: 'Please wait a moment before submitting.' });
      setSubmitting(false);
      return;
    }

    try {
      if (isFirebaseConfigured() && !customEndpoint) {
        const { saveContactMessage } = await import('../../lib/db');
        await saveContactMessage({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
        });
        setStatus({
          type: 'success',
          text: 'Thank you — your message has been saved.',
        });
        setForm({ name: '', email: '', message: '', website: '' });
        return;
      }

      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      const isStaticHost =
        host.endsWith('github.io') || host === 'localhost' || host === '127.0.0.1';

      if (!customEndpoint && isStaticHost) {
        setStatus({
          type: 'error',
          text: 'Contact database is not configured for this build yet. Add your VITE_FIREBASE_* secrets in GitHub Actions (or VITE_CONTACT_ENDPOINT) and redeploy.',
        });
        return;
      }

      const endpoint = customEndpoint || CONTACT.formAction;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
          website: form.website,
          elapsedMs: Date.now() - formLoadedAt.current,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 404 || res.status === 405) {
          throw new Error(
            'Contact endpoint is not active on static hosting. Configure Firebase or VITE_CONTACT_ENDPOINT.'
          );
        }
        throw new Error(payload.error || 'Unable to send your message right now.');
      }
      setStatus({
        type: 'success',
        text: payload.message || 'Thank you — your message has been delivered.',
      });
      setForm({ name: '', email: '', message: '', website: '' });
    } catch (err) {
      const msg =
        err?.code === 'permission-denied'
          ? 'Firestore security rules blocked this write. Allow public create on contact_messages in Firebase Console.'
          : err?.message;
      setStatus({
        type: 'error',
        text:
          msg ||
          'Message delivery failed. Please check your connection or try again later.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-label={CONTACT.heading}
      className="border-t border-crema/10 bg-roast/40 px-4 py-24 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <div
          className={`grid gap-12 ${
            hasInfo ? 'lg:grid-cols-12' : 'mx-auto max-w-2xl'
          }`}
        >
          <div className={hasInfo ? 'lg:col-span-5' : 'text-center'}>
            <p className="text-xs font-semibold uppercase tracking-widePlus text-crema">
              {CONTACT.eyebrow}
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold text-cream sm:text-5xl">
              {CONTACT.heading}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-cream/75 sm:text-base">
              {CONTACT.subtitle}
            </p>

            {hasInfo && (
              <div className="mt-8 space-y-4 border-t border-crema/15 pt-6 text-sm text-cream/85">
                {BUSINESS.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-crema" />
                    <span>{BUSINESS.address}</span>
                  </div>
                )}
                {BUSINESS.openingHours && (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-crema" />
                    <span>{BUSINESS.openingHours}</span>
                  </div>
                )}
                {BUSINESS.email && (
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-crema" />
                    <a href={`mailto:${BUSINESS.email}`} className="hover:text-crema">
                      {BUSINESS.email}
                    </a>
                  </div>
                )}
                {(BUSINESS.phone || BUSINESS.whatsapp) && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-crema" />
                    <span>{BUSINESS.phone || BUSINESS.whatsapp}</span>
                  </div>
                )}
                {BUSINESS.googleMapsUrl && (
                  <a
                    href={BUSINESS.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="touch-target inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-editorial text-crema hover:underline"
                  >
                    Open in Google Maps <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className={hasInfo ? 'lg:col-span-7' : ''}>
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass-panel rounded-3xl p-6 shadow-glass sm:p-8"
            >
              {/* Honeypot anti-spam field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold uppercase tracking-editorial text-crema"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="mt-2 min-h-[44px] w-full rounded-xl border border-crema/20 bg-espresso/80 px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:border-crema focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold uppercase tracking-editorial text-crema"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="mt-2 min-h-[44px] w-full rounded-xl border border-crema/20 bg-espresso/80 px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:border-crema focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold uppercase tracking-editorial text-crema"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us what you are looking for..."
                  className="mt-2 w-full rounded-xl border border-crema/20 bg-espresso/80 px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:border-crema focus:outline-none"
                />
              </div>

              {status.type !== 'idle' && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`mt-5 flex items-start gap-2.5 rounded-2xl border p-3.5 text-sm ${
                    status.type === 'success'
                      ? 'border-crema/40 bg-cocoa/50 text-crema'
                      : 'border-red-400/40 bg-red-950/40 text-red-200'
                  }`}
                >
                  {status.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{status.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="touch-target mt-6 inline-flex w-full items-center justify-center rounded-full bg-crema px-7 py-3.5 text-xs font-semibold uppercase tracking-editorial text-espresso shadow-glow transition hover:bg-cream disabled:cursor-wait disabled:opacity-70 sm:w-auto"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
