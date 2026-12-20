import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site';
import { usePageSeo } from '../lib/seo';
import { EditorialImage } from '../components/EditorialImage';

export function AboutPage() {
  const { author } = siteConfig;

  usePageSeo({
    title: 'About',
    description: `Learn about the editorial mission behind ${siteConfig.name} and author ${author.name}'s engineering background.`,
    canonicalPath: '/about',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="border-b border-slate-200 pb-10">
        <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
          About {siteConfig.name}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Written by engineers, tested against production workflows
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600">
          {siteConfig.name} publishes focused, well-structured tutorials designed to help developers solve real architectural, performance, and deployment problems without digging through bloated guides.
        </p>
      </header>

      {/* Author Profile Section */}
      <section className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
        <div className="md:col-span-4">
          <EditorialImage
            src={author.avatar}
            alt={`Portrait of ${author.name}`}
            aspectClass="aspect-square"
            className="rounded-xl border border-slate-200"
            fallbackLabel={author.name}
          />
          <div className="mt-4">
            <h2 className="text-lg font-bold text-slate-900">{author.name}</h2>
            <p className="text-sm text-slate-600">{author.role}</p>
            <p className="mt-1 text-xs text-slate-500">{author.location}</p>
          </div>
        </div>

        <div className="space-y-4 text-base leading-relaxed text-slate-700 md:col-span-8">
          {author.fullBio.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}

          <div className="border-t border-slate-200 pt-6">
            <h3 className="text-sm font-semibold tracking-wider text-slate-900 uppercase">
              Experience & credentials
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              {author.credentials.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-700"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Editorial Standards */}
      <section className="mt-16 border-t border-slate-200 pt-12">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Editorial standards
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2">
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-base font-semibold text-slate-900">
              Verified code examples
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Every TypeScript snippet, React hook, and Nginx configuration is compiled or validated against current stable tooling before publication.
            </p>
          </div>
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-base font-semibold text-slate-900">
              Maintained over time
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Each article displays both its initial publication date and most recent revision date so you can judge relevance at a glance.
            </p>
          </div>
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-base font-semibold text-slate-900">
              Independent recommendations
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Guides focus on open standards and practical trade-offs rather than sponsored tool promotions. Display advertising supports ongoing writing and hosting.
            </p>
          </div>
          <div className="border-t border-slate-200 pt-4">
            <h3 className="text-base font-semibold text-slate-900">
              Fast, accessible reading
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              All content compiles to static HTML, CSS, and JavaScript with semantic landmarks, keyboard navigation, and reserved layout containers to keep reading calm.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Callout */}
      <section className="mt-16 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">
          Spotted a typo or have a topic request?
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
          Technical corrections, deployment questions, and suggestions for future guides are always welcome.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Link
            to="/contact"
            className="inline-flex min-h-[42px] items-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Get in touch
          </Link>
          <a
            href={`mailto:${siteConfig.email}`}
            className="text-sm font-medium text-blue-700 hover:underline"
          >
            {siteConfig.email}
          </a>
        </div>
      </section>
    </div>
  );
}
