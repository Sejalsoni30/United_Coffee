import { ArrowLeft } from 'lucide-react';
import { BUSINESS } from '../data/content';

export function PrivacyPage({ onNavigate }) {
  return (
    <main className="mx-auto min-h-[75vh] max-w-3xl px-4 pb-20 pt-32 sm:px-6">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="touch-target inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-editorial text-crema transition hover:text-cream"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <h1 className="mt-8 font-display text-4xl font-semibold text-cream sm:text-5xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-cream/65">
        {BUSINESS.brand} — Last updated {new Date().getFullYear()}
      </p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed text-cream/85">
        <section>
          <h2 className="font-display text-2xl text-crema">Information We Collect</h2>
          <p className="mt-2">
            When you submit a message through our contact form, we collect only the details
            you choose to provide—such as your name, email address, and message—solely to
            respond to your inquiry.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-crema">Cookies & Analytics</h2>
          <p className="mt-2">
            This website does not deploy advertising trackers or third-party behavioral
            cookies. Essential browser state may be used strictly to ensure smooth
            rendering and security.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-crema">Data Retention & Rights</h2>
          <p className="mt-2">
            Inquiry messages are retained only as long as necessary to address your
            request. You may request deletion or correction of your correspondence at any
            time via our contact form{BUSINESS.email ? ` or at ${BUSINESS.email}` : ''}.
          </p>
        </section>
      </div>
    </main>
  );
}
