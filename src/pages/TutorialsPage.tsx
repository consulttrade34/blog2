import { useEffect, useMemo, useRef, useTransition } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { siteConfig } from '../config/site';
import { getAllTutorials, getCategoriesWithCounts } from '../lib/tutorials';
import { usePageSeo } from '../lib/seo';
import { TutorialCard } from '../components/TutorialCard';

export function TutorialsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [, startTransition] = useTransition();

  const allTutorials = useMemo(() => getAllTutorials(), []);
  const categories = useMemo(() => getCategoriesWithCounts(), []);

  const activeCategory = searchParams.get('category') || 'All';
  const query = searchParams.get('q') || '';
  const requestedPage = Number(searchParams.get('page') || '1');
  const shouldFocusSearch = searchParams.get('focus') === 'search';

  usePageSeo({
    title: activeCategory !== 'All' ? `${activeCategory} Tutorials` : 'Tutorials',
    description:
      activeCategory !== 'All'
        ? `Browse all ${activeCategory} engineering tutorials, code examples, and production checklists on ${siteConfig.name}.`
        : `Browse and search the complete archive of technical tutorials on React, TypeScript, web performance, and Linux deployment.`,
    canonicalPath: '/tutorials',
  });

  useEffect(() => {
    if (shouldFocusSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [shouldFocusSearch]);

  const filteredTutorials = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return allTutorials.filter((tutorial) => {
      const matchesCategory =
        activeCategory === 'All' || tutorial.category === activeCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        tutorial.title.toLowerCase().includes(normalizedQuery) ||
        tutorial.summary.toLowerCase().includes(normalizedQuery) ||
        tutorial.category.toLowerCase().includes(normalizedQuery) ||
        tutorial.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [allTutorials, activeCategory, query]);

  const perPage = siteConfig.pagination.tutorialsPerPage;
  const totalPages = Math.max(1, Math.ceil(filteredTutorials.length / perPage));
  const currentPage = Number.isFinite(requestedPage)
    ? Math.min(Math.max(1, Math.floor(requestedPage)), totalPages)
    : 1;

  const paginatedTutorials = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return filteredTutorials.slice(start, start + perPage);
  }, [filteredTutorials, currentPage, perPage]);

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams);
    next.delete('focus');
    for (const [key, value] of Object.entries(updates)) {
      if (!value || value === 'All' || (key === 'page' && value === '1')) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    setSearchParams(next, { replace: true });
  }

  function handleQueryChange(value: string) {
    startTransition(() => {
      updateParams({ q: value || null, page: '1' });
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Tutorials archive
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Search across every guide, filter by discipline, or browse the full index of React, TypeScript, Web Development, and Linux cloud tutorials.
        </p>
      </div>

      {/* Search & Category Controls */}
      <div className="mt-8 flex flex-col gap-5 border-y border-slate-200 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            placeholder="Search title, tag, or topic..."
            aria-label="Filter tutorials by keyword"
            className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white py-2 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-700 focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => updateParams({ q: null, page: '1' })}
              aria-label="Clear search query"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div
          role="tablist"
          aria-label="Filter tutorials by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {['All', ...categories.map((cat) => cat.name)].map((categoryName) => {
            const active = activeCategory === categoryName;
            return (
              <button
                key={categoryName}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateParams({ category: categoryName, page: '1' })}
                className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {categoryName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <div className="mt-6 flex items-center justify-between text-xs font-medium text-slate-500 tabular-nums">
        <span>
          Showing {paginatedTutorials.length} of {filteredTutorials.length}{' '}
          {filteredTutorials.length === 1 ? 'tutorial' : 'tutorials'}
          {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
        </span>
        {activeCategory !== 'All' || query ? (
          <button
            type="button"
            onClick={() => updateParams({ category: null, q: null, page: '1' })}
            className="text-blue-700 hover:text-blue-800 hover:underline"
          >
            Clear all filters
          </button>
        ) : null}
      </div>

      {/* Tutorial Grid */}
      {paginatedTutorials.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paginatedTutorials.map((tutorial) => (
            <TutorialCard key={tutorial.slug} tutorial={tutorial} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 px-6 py-14 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            No matching tutorials
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            No guides matched “{query}”{activeCategory !== 'All' ? ` in ${activeCategory}` : ''}.
          </p>
          <button
            type="button"
            onClick={() => updateParams({ category: null, q: null, page: '1' })}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-50"
          >
            Show all tutorials
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 ? (
        <nav
          aria-label="Tutorial archive pagination"
          className="mt-12 flex items-center justify-between border-t border-slate-200 pt-6"
        >
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => updateParams({ page: String(currentPage - 1) })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-1 tabular-nums">
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (pageNum) => {
                const isCurrent = pageNum === currentPage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => updateParams({ page: String(pageNum) })}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-md text-xs font-medium transition-colors ${
                      isCurrent
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              }
            )}
          </div>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => updateParams({ page: String(currentPage + 1) })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      ) : null}

      {/* Categories Directory (#categories anchor for Header & Footer links) */}
      <section
        id="categories"
        aria-labelledby="categories-directory-heading"
        className="mt-20 scroll-mt-24 border-t border-slate-200 pt-14"
      >
        <h2
          id="categories-directory-heading"
          className="text-2xl font-bold tracking-tight text-slate-900"
        >
          Browse by category
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Select a discipline below to filter the archive directly.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {categories.map((category) => (
            <Link
              key={category.slug}
              to={`/tutorials?category=${encodeURIComponent(category.name)}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-blue-700"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold text-slate-900 transition-colors group-hover:text-blue-700">
                    {category.name}
                  </h3>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {category.count} {category.count === 1 ? 'guide' : 'guides'}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {category.description}
                </p>
              </div>
              <span className="mt-4 text-xs font-semibold text-blue-700">
                Explore {category.name} →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
