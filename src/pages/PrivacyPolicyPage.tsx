import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site';
import { usePageSeo } from '../lib/seo';

export function PrivacyPolicyPage() {
  usePageSeo({
    title: 'Privacy Policy',
    description: `Read the Privacy Policy for ${siteConfig.name}, including disclosures for cookies, analytics, and Google AdSense advertising.`,
    canonicalPath: '/privacy-policy',
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <header className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
          Legal
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-slate-500 tabular-nums">
          Last updated: December 20, 2026
        </p>
      </header>

      <div className="editorial-prose mt-8">
        <p>
          At <strong>{siteConfig.name}</strong> ({siteConfig.url}), respecting reader privacy is important. This Privacy Policy describes what information may be collected when you visit this website, how cookies and third-party advertising networks operate, and the choices you have regarding your data.
        </p>

        <h2>Information We Collect</h2>
        <p>
          {siteConfig.name} is published as a static website and does not require account registration to read tutorials. You may encounter the following categories of information:
        </p>
        <ul>
          <li>
            <strong>Information you voluntarily provide:</strong> If you send an inquiry through our <Link to="/contact">Contact page</Link> or via email, we receive your name, email address, and message content solely to respond to your request.
          </li>
          <li>
            <strong>Standard server and CDN logs:</strong> Like most websites, our hosting provider may automatically record standard technical metadata such as IP address, browser type, referring page, requested URL, and timestamp to ensure reliability and protect against abuse.
          </li>
        </ul>

        <h2>Cookies and Similar Technologies</h2>
        <p>
          Cookies are small text files stored by your browser when you visit a website. We and our third-party partners may use cookies, local storage, or web beacons to remember display preferences, understand aggregate site traffic, and deliver relevant advertising.
        </p>
        <p>
          You can control or disable cookies at any time through your browser settings. Please note that blocking certain cookies may affect how advertising or embedded third-party services behave.
        </p>

        <h2>Google AdSense and Third-Party Advertising</h2>
        <p>
          This site may display advertisements served by <strong>Google AdSense</strong> and other third-party advertising vendors. Third-party vendors, including Google, use cookies to serve ads based on a visitor&apos;s prior visits to {siteConfig.name} or other websites on the internet.
        </p>
        <ul>
          <li>
            Google&apos;s use of advertising cookies (including the DoubleClick cookie) enables Google and its partners to serve personalized or non-personalized ads to visitors based on their visits to this site and/or other sites online.
          </li>
          <li>
            Visitors may opt out of personalized advertising by visiting{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Ads Settings
            </a>
            .
          </li>
          <li>
            You can also learn about opting out of third-party vendor cookies for personalized advertising by visiting{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
            >
              aboutads.info/choices
            </a>{' '}
            or reviewing Google&apos;s advertising technologies policy at{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
            >
              policies.google.com/technologies/ads
            </a>
            .
          </li>
        </ul>
        <p>
          {siteConfig.name} has no access to or direct control over the cookies placed by third-party advertisers. Consult the respective privacy policies of those third-party ad servers for more detailed information about their practices and opt-out instructions.
        </p>

        <h2>External Links</h2>
        <p>
          Our tutorials occasionally link to official documentation, GitHub repositories, or third-party technical resources. We are not responsible for the content or privacy practices of external websites. We encourage you to read the privacy policy of any external site you visit.
        </p>

        <h2>Data Retention and Security</h2>
        <p>
          Messages submitted through our contact channels are retained only as long as reasonably necessary to respond and maintain communication records. We do not sell, rent, or trade your personal contact information to third parties.
        </p>

        <h2>Children&apos;s Privacy</h2>
        <p>
          {siteConfig.name} is intended for a general audience of software developers and learners. We do not knowingly collect personally identifiable information from children under the age of 13. If you believe a child has submitted personal data through our contact form, please reach out immediately so we can remove it.
        </p>

        <h2>Your Privacy Rights (GDPR &amp; CCPA)</h2>
        <p>
          Depending on where you live—including the European Economic Area, the United Kingdom, or California—you may have the right to request access to, correction of, or deletion of personal information we hold about you, as well as the right to withdraw consent for personalized advertising cookies.
        </p>

        <h2>Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy from time to time to reflect new services, legal requirements, or changes in advertising configurations. Revisions take effect immediately when posted on this page with an updated date above.
        </p>

        <h2>Contact Regarding Privacy</h2>
        <p>
          If you have any questions about this Privacy Policy, please email{' '}
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a> or visit our{' '}
          <Link to="/contact">Contact page</Link>.
        </p>
      </div>
    </div>
  );
}
