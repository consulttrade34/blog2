import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site';
import { usePageSeo } from '../lib/seo';

export function TermsPage() {
  usePageSeo({
    title: 'Terms of Service',
    description: `Terms and conditions governing use of tutorials, code snippets, and resources on ${siteConfig.name}.`,
    canonicalPath: '/terms',
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
          Legal
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-3 text-sm text-slate-500 tabular-nums">
          Last updated: December 20, 2026
        </p>
      </header>

      <div className="editorial-prose mt-8">
        <p>
          By accessing or reading content on <strong>{siteConfig.name}</strong> ({siteConfig.url}), you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please discontinue use of the site.
        </p>

        <h2>Educational Use and Code Snippets</h2>
        <p>
          Tutorials and written explanations are provided for educational and informational purposes. Unless explicitly noted otherwise inside an article:
        </p>
        <ul>
          <li>
            You are free to copy, adapt, and use short code snippets published in our tutorials inside your personal and commercial software projects without attribution.
          </li>
          <li>
            Full written articles, editorial photography, diagrams, and site design elements remain the intellectual property of {siteConfig.name} and may not be republished verbatim or scraped to mirror this site without written permission.
          </li>
        </ul>

        <h2>Accuracy and No Warranty</h2>
        <p>
          We make a reasonable effort to verify tutorials, commands, and configuration examples before publishing. However, software libraries, browser APIs, and cloud platforms evolve continuously. All content is provided &ldquo;as is&rdquo; without warranties of any kind, express or implied.
        </p>
        <p>
          Always review commands, firewall rules, Nginx configurations, and production scripts in a staging environment before running them on live systems.
        </p>

        <h2>Limitation of Liability</h2>
        <p>
          In no event shall {siteConfig.name} or its author be liable for any direct, indirect, incidental, consequential, or special damages arising from your use of, or inability to use, the materials and code examples presented on this website.
        </p>

        <h2>Advertising and Third-Party Links</h2>
        <p>
          This site may display third-party advertisements (such as Google AdSense) and include links to external websites or documentation. {siteConfig.name} does not endorse and is not responsible for the availability, accuracy, or content of external websites or advertised products.
        </p>

        <h2>Acceptable Use</h2>
        <p>
          You agree not to misuse the site by attempting unauthorized access to hosting infrastructure, interfering with normal service operation, submitting automated spam through our contact form, or violating applicable laws.
        </p>

        <h2>Modifications</h2>
        <p>
          We reserve the right to revise these Terms of Service at any time without prior notice. Continued use of {siteConfig.name} following any posted changes constitutes acceptance of the revised terms.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about these Terms of Service may be sent to{' '}
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a> or via our{' '}
          <Link to="/contact">Contact page</Link>.
        </p>
      </div>
    </div>
  );
}
