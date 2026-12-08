import * as cheerio from 'cheerio';
import type { AnyNode, Element } from 'domhandler';

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'a',
  'span',
  'h2',
  'h3',
  'ul',
  'ol',
  'li',
  'img',
]);

// Tag berbahaya yang isi teksnya tidak boleh di-unwrap
const DROP_WITH_CONTENT_TAGS = new Set(['script', 'style', 'iframe', 'object', 'embed', 'svg', 'noscript']);

const GLOBAL_ATTRS = ['class'];

const ATTRS_BY_TAG: Record<string, string[]> = {
  a: ['href', 'target', 'rel'],
  p: ['style'],
  span: ['style'],
  strong: ['style'],
  b: ['style'],
  em: ['style'],
  i: ['style'],
  img: ['src', 'alt', 'loading'],
};

const ALLOWED_FONT_SIZES_PX = new Set([11, 12, 14, 16, 18, 20, 24]);

const FONT_SIZE_CLASSES: Record<number, string> = {
  11: 'article-fs-11',
  12: 'article-fs-12',
  14: 'article-fs-14',
  16: 'article-fs-16',
  18: 'article-fs-18',
  20: 'article-fs-20',
  24: 'article-fs-24',
};

const SAFE_CLASSES = new Set([
  'article-link',
  'ql-size-small',
  'ql-size-large',
  'ql-size-huge',
  'ql-align-center',
  'ql-align-right',
  'ql-align-justify',
  'article-fs-11',
  'article-fs-12',
  'article-fs-14',
  'article-fs-16',
  'article-fs-18',
  'article-fs-20',
  'article-fs-24',
]);

const FONT_STYLE_TAGS = new Set(['span', 'p', 'strong', 'b', 'em', 'i']);

function extractAllowedFontSizePx(style: string): number | null {
  const match = style.match(/font-size\s*:\s*(\d{2})px\b/i);
  if (!match) return null;
  const px = Number.parseInt(match[1], 10);
  return ALLOWED_FONT_SIZES_PX.has(px) ? px : null;
}

function isSafeUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  return /^https?:\/\//i.test(url);
}

function normalizeImageSrc(src: string): string {
  const trimmed = src.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/^https?:\/\/[^/]+\/((?:storage|api\/media)\/.+)$/i);
  if (match) {
    return `/${match[1]}`;
  }
  return trimmed;
}

function isSafeImageSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('data:image/')) {
    return true;
  }
  return /^https?:\/\//i.test(trimmed);
}

function setFontSizeOnElement($el: cheerio.Cheerio<Element>, px: number): void {
  $el.attr('style', `font-size: ${px}px;`);
  const sizeClass = FONT_SIZE_CLASSES[px];
  if (!sizeClass) return;

  const existing = ($el.attr('class') ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!existing.includes(sizeClass)) {
    existing.push(sizeClass);
  }
  const safe = existing.filter((c) => SAFE_CLASSES.has(c));
  if (safe.length > 0) {
    $el.attr('class', safe.join(' '));
  }
}

function sanitizeElement($: cheerio.CheerioAPI, el: Element): void {
  const tag = el.tagName.toLowerCase();
  const $el = $(el);
  const allowedAttrs = new Set([...GLOBAL_ATTRS, ...(ATTRS_BY_TAG[tag] ?? [])]);

  const attrs = el.attribs ?? {};
  for (const attrName of Object.keys(attrs)) {
    if (!allowedAttrs.has(attrName.toLowerCase())) {
      $el.removeAttr(attrName);
    }
  }

  if (FONT_STYLE_TAGS.has(tag)) {
    const currentStyle = $el.attr('style');
    const stylePx = currentStyle ? extractAllowedFontSizePx(currentStyle) : null;

    if (stylePx !== null) {
      setFontSizeOnElement($el, stylePx);
    } else {
      if (currentStyle !== undefined) {
        $el.removeAttr('style');
      }
      const clsList = ($el.attr('class') ?? '').trim().split(/\s+/).filter(Boolean);
      for (const cls of clsList) {
        const m = cls.match(/^ql-size-(\d{2})px$/i);
        if (m) {
          const px = Number.parseInt(m[1], 10);
          if (ALLOWED_FONT_SIZES_PX.has(px)) {
            setFontSizeOnElement($el, px);
            break;
          }
        }
      }
    }
  }

  const classAttr = $el.attr('class');
  if (classAttr !== undefined) {
    const safeClasses = classAttr
      .trim()
      .split(/\s+/)
      .filter((c) => SAFE_CLASSES.has(c));
    if (safeClasses.length === 0) {
      $el.removeAttr('class');
    } else {
      $el.attr('class', Array.from(new Set(safeClasses)).join(' '));
    }
  }

  if (tag === 'a') {
    const href = ($el.attr('href') ?? '').trim();
    if (!isSafeUrl(href)) {
      $el.removeAttr('href');
      $el.removeAttr('target');
      $el.removeAttr('rel');
    } else {
      $el.attr('href', href);
      $el.attr('target', '_blank');
      $el.attr('rel', 'noopener noreferrer');
    }
  }

  if (tag === 'img') {
    const rawSrc = $el.attr('src') ?? '';
    const normalized = normalizeImageSrc(rawSrc);
    if (normalized && isSafeImageSrc(normalized)) {
      $el.attr('src', normalized);
      $el.attr('loading', 'lazy');
      $el.attr('alt', ($el.attr('alt') ?? '').trim());
    } else {
      $el.remove();
    }
  }
}

function walkAndSanitize($: cheerio.CheerioAPI, parent: AnyNode): void {
  const children = $(parent).contents().toArray();
  for (const child of children) {
    if (child.type === 'text') {
      continue;
    }
    if (child.type !== 'tag') {
      $(child).remove();
      continue;
    }

    const el = child as Element;
    const tag = el.tagName.toLowerCase();

    if (DROP_WITH_CONTENT_TAGS.has(tag)) {
      $(el).remove();
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      walkAndSanitize($, el);
      $(el).replaceWith($(el).contents());
      continue;
    }

    sanitizeElement($, el);
    if (el.parent) {
      walkAndSanitize($, el);
    }
  }
}

export function cleanRichHtml(html: string | null | undefined): string {
  const trimmed = String(html ?? '').trim();
  if (!trimmed) return '';

  const $ = cheerio.load(`<div id="__root">${trimmed}</div>`, {}, false);
  const root = $('#__root')[0];
  if (!root) return '';

  walkAndSanitize($, root);
  return ($('#__root').html() ?? '').trim();
}

export function prepareArticleContent(raw: string): { content: string } | { error: string } {
  const clean = cleanRichHtml(raw);
  const $ = cheerio.load(`<div>${clean}</div>`, {}, false);
  const plain = $('div').text().replace(/\s+/g, ' ').trim();
  const hasImage = /<img\b/i.test(clean);

  if (plain === '' && !hasImage) {
    return { error: 'Isi artikel wajib diisi (minimal 10 karakter teks atau sisipkan gambar).' };
  }

  if (plain.length < 10 && !hasImage) {
    return { error: 'Isi artikel minimal 10 karakter (atau sisipkan gambar).' };
  }

  return { content: clean };
}
