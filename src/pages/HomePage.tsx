import { useMemo, useState, useTransition, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { siteConfig } from '../config/site';
import {
  getAllTutorials,
  getCategoriesWithCounts,
  getFeaturedTutorials,
} from '../lib/tutorials';
import { usePageSeo } from '../lib/seo';
import { TutorialCard } from '../components/TutorialCard';

export function HomePage() {
  usePageSeo({
    canonicalPath: '/',
    description: siteConfig.description,
  });

  const navigate = useNavigate();
  const allTutorials = useMemo(() => getAllTutorials(), []);
  const featured = useMemo(() => getFeaturedTutorials(), []);
  const categories = useMemo(() => getCategoriesWithCounts(), []);

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchInput, setSearchInput] = useState('');
  const [filterQuery, setFilterQuery] = useState('');
  const [, startTransition] = useTransition();

  const leadTutorial = featured[0] ?? allTutorials[0];
  const isFiltering = selectedCategory !== 'All' || filterQuery.trim().length > 0;

  const filteredTutorials = useMemo(() => {
    const query = filterQuery.trim().toLowerCase();
    return allTutorials.filter((tutorial) => {
      const matchesCategory =
        selectedCategory === 'All' || tutorial.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        tutorial.title.toLowerCase().includes(query) ||
        tutorial.summary.toLowerCase().includes(query) ||
        tutorial.category.toLowerCase().includes(query) ||
        tutorial.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    });
  }, [allTutorials, selectedCategory, filterQuery]);

  const gridTutorials = isFiltering
    ? filteredTutorials
    : allTutorials.filter((tutorial) => tutorial.slug !== leadTutorial?.slug);

  function handleSearchChange(value: string) {
    setSearchInput(value);
    startTransition(() => {
      setFilterQuery(value);
    });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      navigate(`/tutorials?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/tutorials');
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      {/* Editorial Hero Introduction */}
      <section className="border-b border-slate-200 py-14 sm:py-18 lg:py-20">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
            Engineering Tutorials & Field Notes
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1]">
            Practical guides for building fast, reliable web software
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
            Clear, tested walkthroughs covering React architecture, strict TypeScript patterns, browser performance, and Linux cloud deployment—with copyable code and zero fluff.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            className="mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search tutorials by topic, hook, or tool..."
                aria-label="Search tutorials"
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-700 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Browse Archive
            </button>
          </form>
        </div>
      </section>

      {/* Featured Lead Tutorial */}
      {leadTutorial && !isFiltering ? (
        <section aria-labelledby="featured-heading" className="pt-14">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 id="featured-heading" className="text-xl font-bold tracking-tight text-slate-900">
              Featured tutorial
            </h2>
            <Link
              to="/tutorials"
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <TutorialCard tutorial={leadTutorial} variant="lead" eager />
        </section>
      ) : null}

      {/* Interactive Category Filter + Latest Tutorials */}
      <section aria-labelledby="latest-heading" className="pt-16">
        <div className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-5 md:flex-row md:items-end">
          <div>
            <h2 id="latest-heading" className="text-xl font-bold tracking-tight text-slate-900">
              {isFiltering ? 'Matching tutorials' : 'Latest tutorials'}
            </h2>
            <p className="mt-1 text-sm text-slate-500 tabular-nums">
              {isFiltering
                ? `${gridTutorials.length} ${gridTutorials.length === 1 ? 'guide' : 'guides'} found`
                : 'Step-by-step engineering guides updated regularly'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter tutorials by category"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            {['All', ...categories.map((cat) => cat.name)].map((categoryName) => {
              const active = selectedCategory === categoryName;
              return (
                <button
                  key={categoryName}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(categoryName)}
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

        {gridTutorials.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {gridTutorials.map((tutorial) => (
              <TutorialCard key={tutorial.slug} tutorial={tutorial} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
            <h3 className="text-base font-semibold text-slate-900">
              No tutorials matched your filter
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Try a broader search term or switch back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchInput('');
                setFilterQuery('');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-50"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {/* Explore by Category Directory */}
      <section aria-labelledby="topics-heading" className="mt-18 border-t border-slate-200 pt-14">
        <div className="max-w-2xl">
          <h2 id="topics-heading" className="text-xl font-bold tracking-tight text-slate-900">
            Core topics
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Every guide is organized into four focused engineering disciplines so you can quickly find reference material when shipping.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              to={`/tutorials?category=${encodeURIComponent(category.name)}`}
              className="group flex flex-col border-t border-slate-200 pt-4 transition-colors hover:border-blue-700"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900 transition-colors group-hover:text-blue-700">
                  {category.name}
                </h3>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {category.count}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {category.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
