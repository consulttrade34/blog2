import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site';
import { getCategoriesWithCounts } from '../lib/tutorials';

export function Footer() {
  const categories = getCategoriesWithCounts();

  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="text-base font-bold tracking-tight text-slate-900"
            >
              {siteConfig.name}
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600">
              {siteConfig.tagline} Published as a fast, static archive of practical engineering guides.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider text-slate-900 uppercase">
              Quick links
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/" className="transition-colors hover:text-slate-900">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/tutorials" className="transition-colors hover:text-slate-900">
                  All Tutorials
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-slate-900">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-slate-900">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider text-slate-900 uppercase">
              Categories
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    to={`/tutorials?category=${encodeURIComponent(category.name)}`}
                    className="transition-colors hover:text-slate-900"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold tracking-wider text-slate-900 uppercase">
              Legal & policies
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link
                  to="/privacy-policy"
                  className="transition-colors hover:text-slate-900"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="transition-colors hover:text-slate-900">
                  Terms of Service
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  className="transition-colors hover:text-slate-900"
                >
                  Sitemap
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="transition-colors hover:text-slate-900"
                >
                  {siteConfig.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {siteConfig.copyrightYear} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={siteConfig.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-900"
            >
              GitHub
            </a>
            <a
              href={siteConfig.socials.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-900"
            >
              X / Twitter
            </a>
            <a
              href={siteConfig.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-900"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
