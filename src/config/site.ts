export interface AuthorProfile {
  name: string;
  role: string;
  location: string;
  avatar: string;
  shortBio: string;
  fullBio: string[];
  credentials: string[];
}

export interface AdSenseConfig {
  /** Set to true once your Google AdSense account is approved and live. */
  enabled: boolean;
  /** When false and enabled is false, shows subtle reserved layout placeholders so you can preview ad positions without live ads or CLS. Set to false to hide placeholders completely. */
  showPlaceholders: boolean;
  /** Your Google AdSense publisher ID, e.g. "ca-pub-1234567890123456" */
  clientId: string;
  /** Optional individual ad unit slot IDs from your AdSense dashboard */
  slots: {
    belowTitle: string;
    midArticle: string;
    sidebar: string;
  };
}

export interface ContactFormConfig {
  /**
   * Paste your Formspree endpoint (e.g. "https://formspree.io/f/xxxxxxx")
   * or Web3Forms endpoint ("https://api.web3forms.com/submit").
   * Leave empty to run the built-in client-side confirmation preview.
   */
  endpoint: string;
  /** Only needed if using Web3Forms */
  web3FormsAccessKey: string;
}

export const siteConfig = {
  name: 'Codefield',
  titleTemplate: '%s — Codefield',
  defaultTitle: 'Codefield — Practical Engineering Tutorials',
  tagline: 'Clear, field-tested guides on modern web engineering.',
  description:
    'In-depth, production-tested tutorials on React, TypeScript, web performance, and Linux cloud deployment written for practicing developers.',
  url: 'https://codefield.dev',
  language: 'en',
  locale: 'en_US',
  copyrightYear: 2026,
  email: 'hello@codefield.dev',
  socials: {
    github: 'https://github.com/codefield-dev',
    twitter: 'https://x.com/codefield_dev',
    linkedin: 'https://linkedin.com/in/hannahlindstrom-dev',
  },
  categories: [
    {
      name: 'React',
      slug: 'react',
      description: 'Component architecture, hooks, state transitions, and modern rendering patterns.',
    },
    {
      name: 'TypeScript',
      slug: 'typescript',
      description: 'Type-safe domain modeling, generics, validation boundaries, and compiler ergonomics.',
    },
    {
      name: 'Web Development',
      slug: 'web-development',
      description: 'Core Web Vitals, layout stability, semantic HTML, caching, and browser fundamentals.',
    },
    {
      name: 'Linux & Cloud',
      slug: 'linux-cloud',
      description: 'Nginx, TLS, CI/CD, static site hosting, and pragmatic production deployment.',
    },
  ],
  author: {
    name: 'Hannah Lindstrom',
    role: 'Principal Web Engineer & Technical Writer',
    location: 'Seattle, WA',
    avatar: '/src/assets/images/author_portrait_1797785894464.jpg',
    shortBio:
      'Principal frontend and infrastructure engineer with eleven years building resilient web applications, developer tools, and static publishing pipelines.',
    fullBio: [
      'I started Codefield as a structured notebook for the debugging lessons, deployment checklists, and architectural trade-offs that rarely fit inside official documentation.',
      'Over the past eleven years, I have led web platform teams across developer tooling, financial publishing, and high-traffic editorial sites. Most of my day-to-day work lives at the intersection of React, strict TypeScript, browser performance profiling, and Linux server operations.',
      'Every tutorial on this site is written from scratch, tested against current stable tooling, and paired with runnable code you can copy directly into your own repository without fighting hidden abstractions.',
    ],
    credentials: [
      '11+ years shipping production React, TypeScript, and Node.js systems',
      'Former Staff Web Platform Engineer for a developer documentation platform serving 4M monthly readers',
      'Maintainer of open-source Markdown static publishing utilities and Nginx deployment templates',
      'Regular contributor to technical workshops on web performance and accessible interface engineering',
    ],
  } satisfies AuthorProfile,
  adsense: {
    enabled: false,
    showPlaceholders: true,
    clientId: 'ca-pub-0000000000000000',
    slots: {
      belowTitle: '1000000001',
      midArticle: '1000000002',
      sidebar: '1000000003',
    },
  } satisfies AdSenseConfig,
  contactForm: {
    endpoint: '',
    web3FormsAccessKey: '',
  } satisfies ContactFormConfig,
  pagination: {
    tutorialsPerPage: 6,
  },
} as const;

export type SiteCategory = (typeof siteConfig.categories)[number]['name'];
