import { Link } from 'react-router-dom';
import { usePageSeo } from '../lib/seo';

export function NotFoundPage() {
  usePageSeo({
    title: 'Page not found',
    description: 'The page you were looking for could not be found.',
    canonicalPath: '/',
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="font-mono text-sm font-medium text-slate-500">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-base text-slate-600">
        That URL does not match any published tutorial or page. Check the address or browse the archive below.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-[42px] items-center rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          Back to home
        </Link>
        <Link
          to="/tutorials"
          className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          Browse tutorials
        </Link>
      </div>
    </div>
  );
}
