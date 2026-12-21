import { useLayoutEffect, useRef, useState } from 'react';
import { Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TcgImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  aspectClassName?: string;
  fit?: 'contain' | 'cover';
  priority?: boolean;
}

export function TcgImage({
  src,
  alt,
  className,
  imgClassName,
  aspectClassName = 'aspect-[5/7]',
  fit = 'contain',
  priority = false,
}: TcgImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const normalizedSrc =
    src && !src.toLowerCase().endsWith('/img/logo.png') ? src : null;

  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(!normalizedSrc);

  useLayoutEffect(() => {
    if (!normalizedSrc) {
      setFailed(true);
      setLoaded(false);
      return;
    }
    const el = imgRef.current;
    if (el && el.complete) {
      if (el.naturalWidth > 0) {
        setLoaded(true);
        setFailed(false);
      } else {
        setFailed(true);
        setLoaded(false);
      }
    } else {
      setLoaded(false);
      setFailed(false);
    }
  }, [normalizedSrc]);

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-base/90',
        aspectClassName,
        className,
      )}
    >
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-surface via-elevated to-surface"
        />
      )}

      {failed ? (
        <div className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden bg-gradient-to-br from-[#141c2f] via-[#0e1424] to-[#1a1325] p-3 text-center">
          <img
            src="/brand/card-back.png"
            alt=""
            aria-hidden="true"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-base/95 via-base/60 to-base/30"
          />
          <div className="relative z-10 flex flex-col items-center gap-1.5 pb-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/35 bg-base/70 text-accent-hover backdrop-blur-sm">
              <Layers className="h-4 w-4" />
            </div>
            <span className="line-clamp-2 font-display text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
              {alt}
            </span>
          </div>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={normalizedSrc ?? ''}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => {
            setFailed(false);
            setLoaded(true);
          }}
          onError={() => {
            setFailed(true);
            setLoaded(false);
          }}
          className={cn(
            'h-full w-full transition-opacity duration-200 ease-[var(--ease-out)]',
            fit === 'contain' ? 'object-contain' : 'object-cover',
            loaded ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
        />
      )}
    </div>
  );
}
