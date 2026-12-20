import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatTutorialDate, type Tutorial } from '../lib/tutorials';
import { EditorialImage } from './EditorialImage';

interface TutorialCardProps {
  tutorial: Tutorial;
  variant?: 'default' | 'lead' | 'compact';
  eager?: boolean;
}

export function TutorialCard({
  tutorial,
  variant = 'default',
  eager = false,
}: TutorialCardProps) {
  const articleUrl = `/tutorials/${tutorial.slug}`;

  if (variant === 'lead') {
    return (
      <article className="group grid grid-cols-1 items-stretch gap-8 rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300 lg:grid-cols-12 lg:p-8">
        <div className="lg:col-span-7">
          <Link to={articleUrl} className="block h-full" aria-label={tutorial.title}>
            <EditorialImage
              src={tutorial.coverImage}
              alt={tutorial.title}
              aspectClass="aspect-[16/10] lg:h-full lg:aspect-auto"
              eager={eager}
              fallbackLabel={tutorial.category}
              imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            />
          </Link>
        </div>

        <div className="flex flex-col justify-between lg:col-span-5 lg:py-2">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 tabular-nums">
              <span className="text-blue-700">{tutorial.category}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={tutorial.date}>{formatTutorialDate(tutorial.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{tutorial.readingTime}</span>
            </div>

            <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">
              <Link
                to={articleUrl}
                className="transition-colors hover:text-blue-700"
              >
                {tutorial.title}
              </Link>
            </h2>

            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {tutorial.summary}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-xs font-medium text-slate-500">
              By {tutorial.author}
            </span>
            <Link
              to={articleUrl}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              <span>Read guide</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="group border-b border-slate-200 py-5 last:border-b-0">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 tabular-nums">
          <span className="text-blue-700">{tutorial.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={tutorial.date}>{formatTutorialDate(tutorial.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{tutorial.readingTime}</span>
        </div>
        <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900">
          <Link to={articleUrl} className="transition-colors hover:text-blue-700">
            {tutorial.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {tutorial.summary}
        </p>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300">
      <Link to={articleUrl} className="block" aria-label={tutorial.title}>
        <EditorialImage
          src={tutorial.coverImage}
          alt={tutorial.title}
          aspectClass="aspect-[4/3]"
          eager={eager}
          fallbackLabel={tutorial.category}
          imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      </Link>

      <div className="mt-4 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500 tabular-nums">
            <span className="text-blue-700">{tutorial.category}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={tutorial.date}>{formatTutorialDate(tutorial.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{tutorial.readingTime}</span>
          </div>

          <h3 className="mt-2.5 text-lg font-semibold leading-snug tracking-tight text-slate-900">
            <Link to={articleUrl} className="transition-colors hover:text-blue-700">
              {tutorial.title}
            </Link>
          </h3>

          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
            {tutorial.summary}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs text-slate-500">
          <span>{tutorial.tags.slice(0, 2).join(' · ')}</span>
          <Link
            to={articleUrl}
            className="inline-flex items-center gap-1 font-semibold text-blue-700 transition-colors hover:text-blue-800 whitespace-nowrap shrink-0"
          >
            <span>Read</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
