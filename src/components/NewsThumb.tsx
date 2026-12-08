import { resolveThumbnailUrl } from '@/lib/media';

export function NewsThumb({
  title,
  thumbnail,
  className = '',
  priority = false,
}: {
  title: string;
  thumbnail: string | null | undefined;
  className?: string;
  priority?: boolean;
}) {
  const src = resolveThumbnailUrl(thumbnail);

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={title}
        className={`aspect-video w-full object-cover ${className}`.trim()}
        fetchPriority={priority ? 'high' : undefined}
        loading={priority ? undefined : 'lazy'}
      />
    );
  }

  return <div className={`thumb-placeholder ${className}`.trim()}>Berita</div>;
}
