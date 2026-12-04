/**
 * Vercel Serverless Function: /api/contact
 * Supports Resend (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`)
 * or a configured form webhook (`CONTACT_WEBHOOK_URL`).
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const { name = '', email = '', message = '', website = '', elapsedMs = 5000 } =
      typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};

    // Honeypot & timing spam guards
    if (website) {
      return res.status(200).json({ message: 'Thank you — message received.' });
    }
    if (Number(elapsedMs) < 1200) {
      return res.status(400).json({ error: 'Submission flagged as automated.' });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim();
    const cleanMessage = String(message).trim();

    if (cleanName.length < 2 || cleanName.length > 120) {
      return res.status(400).json({ error: 'Please provide a valid name.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 4000) {
      return res.status(400).json({ error: 'Message must be 10–4000 characters.' });
    }

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL;
    const fromEmail = process.env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev';
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;

    if (resendKey && toEmail) {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: cleanEmail,
          subject: `UNITED COFFEE Inquiry from ${cleanName}`,
          text: `Name: ${cleanName}\nEmail: ${cleanEmail}\n\n${cleanMessage}`,
        }),
      });

      if (!response.ok) {
        return res.status(502).json({ error: 'Email provider rejected request.' });
      }
      return res.status(200).json({ message: 'Thank you — your message has been sent.' });
    }

    if (webhookUrl) {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail, message: cleanMessage }),
      });

      if (!response.ok) {
        return res.status(502).json({ error: 'Form service returned an error.' });
      }
      return res.status(200).json({ message: 'Thank you — your message has been sent.' });
    }

    return res.status(503).json({
      error:
        'Contact email delivery is not configured yet. Set RESEND_API_KEY and CONTACT_TO_EMAIL (or CONTACT_WEBHOOK_URL) in environment variables.',
    });
  } catch {
    return res.status(400).json({ error: 'Invalid request payload.' });
  }
}
