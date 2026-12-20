import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  fallbackLabel?: string;
}

export function EditorialImage({
  src,
  alt,
  aspectClass = 'aspect-[16/10]',
  className = '',
  imgClassName = '',
  eager = false,
  fallbackLabel,
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100 text-slate-400 ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex flex-col items-center gap-2 px-4 text-center">
          <BookOpen className="h-6 w-6 text-slate-400" strokeWidth={1.5} />
          {fallbackLabel ? (
            <span className="text-xs font-medium text-slate-500">{fallbackLabel}</span>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-slate-100 ${aspectClass} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : 'auto'}
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
