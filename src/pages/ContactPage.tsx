import { useState, type FormEvent } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { siteConfig } from '../config/site';
import { usePageSeo } from '../lib/seo';

type SubmitState = 'idle' | 'submitting' | 'success' | 'error';

export function ContactPage() {
  usePageSeo({
    title: 'Contact',
    description: `Reach out to ${siteConfig.name} with tutorial feedback, corrections, topic suggestions, or partnership inquiries.`,
    canonicalPath: '/contact',
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<SubmitState>('idle');
  const [feedback, setFeedback] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const hasEndpoint = Boolean(siteConfig.contactForm.endpoint.trim());

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      setCopiedEmail(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus('error');
      setFeedback('Please fill in your name, email address, and message.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      return;
    }

    setStatus('submitting');
    setFeedback('');

    // If a Formspree or Web3Forms endpoint is configured in src/config/site.ts, send a real POST request
    if (hasEndpoint) {
      try {
        const isWeb3Forms = siteConfig.contactForm.endpoint.includes('web3forms.com');
        const payload = isWeb3Forms
          ? {
              access_key: siteConfig.contactForm.web3FormsAccessKey,
              name: name.trim(),
              email: email.trim(),
              subject: subject.trim() || `Message from ${siteConfig.name}`,
              message: message.trim(),
            }
          : {
              name: name.trim(),
              email: email.trim(),
              subject: subject.trim() || `Message from ${siteConfig.name}`,
              message: message.trim(),
            };

        const response = await fetch(siteConfig.contactForm.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        setStatus('success');
        setFeedback('Thank you—your message has been sent. I will reply within 1–2 business days.');
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } catch {
        setStatus('error');
        setFeedback(
          `Could not deliver the form right now. Please email ${siteConfig.email} directly.`
        );
      }
      return;
    }

    // Preview mode when no external form endpoint has been configured yet
    window.setTimeout(() => {
      setStatus('success');
      setFeedback(
        `Form validation passed. To receive live submissions, add your Formspree or Web3Forms URL inside src/config/site.ts — or email ${siteConfig.email} directly.`
      );
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    }, 250);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
          Contact
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Send a note
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Have a correction for a tutorial, a question about a code sample, or an inquiry about sponsorship? Use the form below or email directly.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-sm font-medium text-slate-900"
              >
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Alex Rivera"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-sm font-medium text-slate-900"
              >
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-subject"
              className="block text-sm font-medium text-slate-900"
            >
              Subject
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Tutorial correction, topic request, or question"
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-sm font-medium text-slate-900"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              name="message"
              required
              rows={6}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Share details, relevant links, or the tutorial slug you are referencing..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
            />
          </div>

          {status === 'error' && feedback ? (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {feedback}
            </p>
          ) : null}

          {status === 'success' && feedback ? (
            <p
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            >
              {feedback}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === 'submitting' ? 'Sending...' : 'Send message'}
          </button>
        </form>

        <aside className="space-y-8 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-sm font-semibold tracking-wider text-slate-900 uppercase">
              Direct email
            </h2>
            <div className="mt-3 flex items-center gap-2.5 text-sm font-medium text-slate-900">
              <Mail className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <a
                href={`mailto:${siteConfig.email}`}
                className="text-blue-700 hover:underline"
              >
                {siteConfig.email}
              </a>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied address</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy email address</span>
                </>
              )}
            </button>
          </div>

          <div className="border-t border-slate-200 pt-6 text-sm leading-relaxed text-slate-600">
            <h2 className="font-semibold text-slate-900">Response expectations</h2>
            <p className="mt-2">
              I review incoming messages once or twice per week. Please include the tutorial URL or error snippet when reporting a code issue so I can reproduce it quickly.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-6 text-sm leading-relaxed text-slate-600">
            <h2 className="font-semibold text-slate-900">Formspree & Web3Forms ready</h2>
            <p className="mt-2">
              To activate live submissions without a backend server, paste your endpoint URL into{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                src/config/site.ts
              </code>
              .
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
