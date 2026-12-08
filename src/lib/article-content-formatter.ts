import { cleanRichHtml } from './rich-html-sanitizer';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function looksLikeRichOrLegacyHtml(content: string): boolean {
  return /<(?:p|br|strong|em|ul|ol|li|h[1-6]|span|div|b|i|u|img)\b/i.test(content);
}

export function extractYoutubeVideoId(text: string): string | null {
  const match = text.match(
    /(?:youtube\.com\/watch\?(?:[^\s&]*&)*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/i
  );
  return match ? match[1] : null;
}

function lineIsOnlyYoutube(line: string, videoId: string): boolean {
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return false;
  const normalized = line.trim();
  return (
    extractYoutubeVideoId(normalized) === videoId &&
    /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?[^\s]*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)[^\s]*$/i.test(
      normalized
    )
  );
}

function youtubeEmbed(videoId: string): string {
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return '';
  const src = `https://www.youtube-nocookie.com/embed/${escapeHtml(videoId)}`;

  return (
    '<div class="article-youtube my-6 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-900 shadow-sm">' +
    '<div class="aspect-video w-full">' +
    `<iframe class="h-full w-full border-0" src="${src}" title="Video YouTube" ` +
    'loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ' +
    'referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>' +
    '</div>' +
    '</div>'
  );
}

function formatRichHtml(html: string): string {
  let cleaned = cleanRichHtml(html);
  if (!cleaned) return '';

  cleaned = cleaned.replace(
    /<p>\s*(?:<a\b[^>]*>)?((?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?[^\s<]*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)[^\s<]*)(?:<\/a>)?\s*<\/p>/gi,
    (fullMatch, url: string) => {
      const id = extractYoutubeVideoId(url);
      return id ? youtubeEmbed(id) : fullMatch;
    }
  );

  return cleaned;
}

function formatInlineLine(line: string): string {
  const regex = /(https?:\/\/[^\s<]+|(?:www\.)[^\s<]+|(?:youtube\.com|youtu\.be)\/[^\s<]+)/gi;
  const parts = line.split(regex);
  if (parts.length <= 1) {
    return escapeHtml(line);
  }

  let out = '';
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    if (i % 2 === 1) {
      const trimmed = part.replace(/[.;:!?)\\\]}'"]+$/, '');
      const suffix = part.slice(trimmed.length);
      const href = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      out += `<a href="${escapeHtml(href)}" class="article-link text-brand-600 underline decoration-brand-600/40 underline-offset-2 hover:text-brand-700" target="_blank" rel="noopener noreferrer">${escapeHtml(trimmed)}</a>${escapeHtml(suffix)}`;
    } else {
      out += escapeHtml(part);
    }
  }
  return out;
}

function formatPlainText(content: string): string {
  const trimmed = content.trim();
  if (!trimmed) return '';

  const blocks = trimmed.split(/\n\s*\n/);
  const html: string[] = [];

  for (const rawBlock of blocks) {
    const block = rawBlock.trim();
    if (!block) continue;

    const lines = block.split('\n');
    let paragraphLines: string[] = [];

    const flushParagraph = () => {
      if (paragraphLines.length === 0) return;
      const parts = paragraphLines.map(formatInlineLine);
      html.push(`<p>${parts.join('<br>\n')}</p>`);
      paragraphLines = [];
    };

    for (const line of lines) {
      const lineTrimmed = line.trim();
      if (!lineTrimmed) continue;

      const videoId = extractYoutubeVideoId(lineTrimmed);
      if (videoId && lineIsOnlyYoutube(lineTrimmed, videoId)) {
        flushParagraph();
        html.push(youtubeEmbed(videoId));
        continue;
      }

      paragraphLines.push(line);
    }

    flushParagraph();
  }

  return html.join('\n');
}

export function formatArticleContentToHtml(content: string): string {
  const normalized = content.replace(/\r\n|\r/g, '\n').trim();
  if (!normalized) return '';

  if (looksLikeRichOrLegacyHtml(normalized)) {
    return formatRichHtml(normalized);
  }

  return formatPlainText(normalized);
}
