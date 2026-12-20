import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site';
import { EditorialImage } from './EditorialImage';

export function AuthorBio() {
  const { author } = siteConfig;

  return (
    <section
      aria-label="About the author"
      className="mt-12 flex flex-col gap-5 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:flex-row sm:items-start"
    >
      <div className="w-16 shrink-0">
        <EditorialImage
          src={author.avatar}
          alt={author.name}
          aspectClass="aspect-square"
          className="rounded-full"
          fallbackLabel={author.name.slice(0, 2)}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h3 className="text-base font-semibold text-slate-900">{author.name}</h3>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-xs font-medium text-slate-500">{author.role}</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {author.shortBio}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium">
          <Link to="/about" className="text-blue-700 hover:text-blue-800 hover:underline">
            More about {author.name.split(' ')[0]}
          </Link>
          <a
            href={`mailto:${siteConfig.email}`}
            className="text-slate-600 hover:text-slate-900 hover:underline"
          >
            {siteConfig.email}
          </a>
        </div>
      </div>
    </section>
  );
}
