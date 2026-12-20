import { useEffect, useRef } from 'react';
import { siteConfig } from '../config/site';

export type AdPlacement = 'belowTitle' | 'midArticle' | 'sidebar';

interface AdSlotProps {
  placement: AdPlacement;
  className?: string;
}

const PLACEMENT_META: Record<
  AdPlacement,
  { minHeightClass: string; dimensionsLabel: string; format: string }
> = {
  belowTitle: {
    minHeightClass: 'min-h-[100px] sm:min-h-[120px]',
    dimensionsLabel: 'Responsive banner (728×90 / fluid)',
    format: 'horizontal',
  },
  midArticle: {
    minHeightClass: 'min-h-[250px]',
    dimensionsLabel: 'In-article responsive unit',
    format: 'fluid',
  },
  sidebar: {
    minHeightClass: 'min-h-[280px]',
    dimensionsLabel: 'Sidebar unit (300×250)',
    format: 'rectangle',
  },
};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({ placement, className = '' }: AdSlotProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const { enabled, showPlaceholders, clientId, slots } = siteConfig.adsense;
  const meta = PLACEMENT_META[placement];
  const slotId = slots[placement];

  useEffect(() => {
    if (!enabled || !clientId || !slotId) return;

    const scriptId = 'adsense-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push attempts in development strict mode
    }
  }, [enabled, clientId, slotId]);

  if (!enabled && !showPlaceholders) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`flex w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-200 bg-slate-50/80 px-4 py-4 text-center ${meta.minHeightClass} ${className}`}
    >
      <span className="text-[11px] font-medium tracking-wider text-slate-400">
        Advertisement
      </span>

      {enabled ? (
        <ins
          ref={insRef}
          className="adsbygoogle mt-2 block w-full"
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-ad-format={meta.format}
          data-full-width-responsive="true"
        />
      ) : (
        <div className="mt-1.5 flex flex-col items-center gap-0.5">
          <p className="text-xs font-medium text-slate-500">
            Reserved AdSense slot ({meta.dimensionsLabel})
          </p>
          <p className="text-[11px] text-slate-400">
            Configure in src/config/site.ts once approved
          </p>
        </div>
      )}
    </aside>
  );
}
