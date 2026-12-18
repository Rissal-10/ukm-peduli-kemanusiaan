export function resolveImageUrl(thumbnail: string | null | undefined): string | null {
  if (!thumbnail) return null;
  if (
    thumbnail.startsWith('/') ||
    thumbnail.startsWith('http://') ||
    thumbnail.startsWith('https://') ||
    thumbnail.startsWith('data:image/')
  ) {
    return thumbnail;
  }
  return `/storage/${thumbnail}`;
}
