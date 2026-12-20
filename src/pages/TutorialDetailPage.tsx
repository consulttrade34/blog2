import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { siteConfig } from '../config/site';
import {
  formatTutorialDate,
  getRelatedTutorials,
  getTutorialBySlug,
  splitMarkdownForAdSlot,
} from '../lib/tutorials';
import { usePageSeo } from '../lib/seo';
import { EditorialImage } from '../components/EditorialImage';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { TableOfContents } from '../components/TableOfContents';
import { AdSlot } from '../components/AdSlot';
import { AuthorBio } from '../components/AuthorBio';
import { TutorialCard } from '../components/TutorialCard';

export function TutorialDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const tutorial = slug ? getTutorialBySlug(slug) : undefined;

  const related = useMemo(
    () => (tutorial ? getRelatedTutorials(tutorial, 3) : []),
    [tutorial]
  );

  const [firstHalf, secondHalf] = useMemo(
    () => (tutorial ? splitMarkdownForAdSlot(tutorial.content) : ['', '']),
    [tutorial]
  );

  const structuredData = useMemo(() => {
    if (!tutorial) return undefined;
    return {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: tutorial.title,
      description: tutorial.summary,
      datePublished: tutorial.date,
      dateModified: tutorial.updatedDate,
      articleSection: tutorial.category,
      keywords: tutorial.tags.join(', '),
      author: {
        '@type': 'Person',
        name: tutorial.author,
      },
      publisher: {
        '@type': 'Organization',
        name: siteConfig.name,
        url: siteConfig.url,
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${siteConfig.url}/tutorials/${tutorial.slug}`,
      },
    };
  }, [tutorial]);

  usePageSeo({
    title: tutorial ? tutorial.title : 'Tutorial not found',
    description: tutorial
      ? tutorial.summary
      : `The requested tutorial could not be found on ${siteConfig.name}.`,
    canonicalPath: tutorial ? `/tutorials/${tutorial.slug}` : '/tutorials',
    ogType: tutorial ? 'article' : 'website',
    publishedTime: tutorial?.date,
    modifiedTime: tutorial?.updatedDate,
    structuredData,
  });

  if (!tutorial) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Tutorial not found
        </h1>
        <p className="mt-3 text-base text-slate-600">
          The guide you requested may have been moved or renamed.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            to="/tutorials"
            className="inline-flex min-h-[42px] items-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Browse all tutorials
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Go home
          </Link>
        </div>
      </div>
    );
  }

  // Shared occurrence counter guarantees TOC anchors stay exact across the split ad unit
  const headingCounts = new Map<string, number>();

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Breadcrumb navigation */}
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link to="/" className="transition-colors hover:text-slate-900">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <Link to="/tutorials" className="transition-colors hover:text-slate-900">
          Tutorials
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <Link
          to={`/tutorials?category=${encodeURIComponent(tutorial.category)}`}
          className="text-slate-700 transition-colors hover:text-blue-700"
        >
          {tutorial.category}
        </Link>
      </nav>

      {/* Article Header */}
      <header className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 tabular-nums">
          <Link
            to={`/tutorials?category=${encodeURIComponent(tutorial.category)}`}
            className="text-blue-700 hover:underline"
          >
            {tutorial.category}
          </Link>
          <span aria-hidden="true">·</span>
          <time dateTime={tutorial.date}>
            Published {formatTutorialDate(tutorial.date)}
          </time>
          {tutorial.updatedDate && tutorial.updatedDate !== tutorial.date ? (
            <>
              <span aria-hidden="true">·</span>
              <span>Updated {formatTutorialDate(tutorial.updatedDate)}</span>
            </>
          ) : null}
          <span aria-hidden="true">·</span>
          <span>{tutorial.readingTime}</span>
        </div>

        <h1 className="mt-3 text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.625rem]">
          {tutorial.title}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-slate-600">
          {tutorial.summary}
        </p>

        <p className="mt-4 text-sm font-medium text-slate-700">
          Written by {tutorial.author}
        </p>
      </header>

      {/* AdSense-safe below-title slot with reserved height to prevent CLS */}
      <div className="mt-8 max-w-4xl">
        <AdSlot placement="belowTitle" />
      </div>

      {/* Main Article + Sticky Sidebar */}
      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          {tutorial.coverImage ? (
            <figure className="mb-10">
              <EditorialImage
                src={tutorial.coverImage}
                alt={tutorial.title}
                aspectClass="aspect-[16/9]"
                eager
                fallbackLabel={tutorial.category}
                className="border border-slate-200"
              />
            </figure>
          ) : null}

          <div className="max-w-[72ch]">
            <MarkdownRenderer content={firstHalf} headingCounts={headingCounts} />

            {secondHalf ? (
              <>
                <AdSlot placement="midArticle" className="my-10" />
                <MarkdownRenderer content={secondHalf} headingCounts={headingCounts} />
              </>
            ) : null}

            {/* Quiet unboxed tag metadata */}
            {tutorial.tags.length > 0 ? (
              <div className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-200 pt-6 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">Topics:</span>
                {tutorial.tags.map((tag, index) => (
                  <span key={tag}>
                    <Link
                      to={`/tutorials?q=${encodeURIComponent(tag)}`}
                      className="transition-colors hover:text-blue-700 hover:underline"
                    >
                      {tag}
                    </Link>
                    {index < tutorial.tags.length - 1 ? (
                      <span aria-hidden="true" className="ml-2 text-slate-300">
                        ·
                      </span>
                    ) : null}
                  </span>
                ))}
              </div>
            ) : null}

            <AuthorBio />

            <div className="mt-8">
              <Link
                to="/tutorials"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to all tutorials</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Sticky Sidebar */}
        <aside className="lg:col-span-4">
          <div className="space-y-8 lg:sticky lg:top-24">
            <TableOfContents headings={tutorial.toc} />
            <AdSlot placement="sidebar" />
          </div>
        </aside>
      </div>

      {/* Related Tutorials */}
      {related.length > 0 ? (
        <section
          aria-labelledby="related-heading"
          className="mt-20 border-t border-slate-200 pt-14"
        >
          <div className="mb-8 flex items-baseline justify-between gap-4">
            <h2
              id="related-heading"
              className="text-2xl font-bold tracking-tight text-slate-900"
            >
              Related tutorials
            </h2>
            <Link
              to="/tutorials"
              className="text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              View archive →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <TutorialCard key={item.slug} tutorial={item} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
