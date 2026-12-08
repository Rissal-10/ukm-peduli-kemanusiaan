import assert from 'node:assert/strict';
import { formatArticleContentToHtml, extractYoutubeVideoId } from '../src/lib/article-content-formatter';
import { decodeSessionToken, encodeSessionToken } from '../src/lib/auth';
import { diffForHumansId, formatArticleDateTime, formatHeaderDate } from '../src/lib/date';
import { cleanRichHtml, prepareArticleContent } from '../src/lib/rich-html-sanitizer';
import { slugify } from '../src/lib/slug';

// 1. RichHtmlSanitizer: XSS & font-size parity
const dirty =
  '<p onclick="alert(1)"><span style="font-size: 12px; color: red;" class="ql-size-12px">Sumber foto</span></p>' +
  '<script>alert("xss")</script>' +
  '<a href="javascript:alert(1)">bad</a>' +
  '<a href="https://unesa.ac.id">UNESA</a>' +
  '<img src="javascript:alert(1)" />' +
  '<img src="/api/media/abc123" alt="Foto kegiatan" />';

const cleaned = cleanRichHtml(dirty);
assert.ok(!cleaned.includes('<script'), 'script tag must be stripped');
assert.ok(!cleaned.includes('onclick'), 'event handlers must be stripped');
assert.ok(!cleaned.includes('javascript:'), 'javascript: URLs must be stripped');
assert.ok(cleaned.includes('font-size: 12px;'), 'allowed font-size 12px must remain');
assert.ok(cleaned.includes('article-fs-12'), 'article-fs-12 class must be attached');
assert.ok(cleaned.includes('rel="noopener noreferrer"'), 'safe links get noopener noreferrer');
assert.ok(cleaned.includes('src="/api/media/abc123"'), 'safe internal media img kept');
assert.ok(cleaned.includes('loading="lazy"'), 'img gets loading="lazy"');

// 2. prepareArticleContent validation
assert.ok('error' in prepareArticleContent('<p>pendek</p>'), 'text < 10 chars rejected');
assert.ok('content' in prepareArticleContent('<p><img src="/api/media/x" /></p>'), 'image-only allowed');
assert.ok('content' in prepareArticleContent('<p>Ini adalah isi artikel yang cukup panjang.</p>'), 'valid text allowed');

// 3. ArticleContentFormatter: YouTube embed + plain-text linkification
assert.equal(extractYoutubeVideoId('https://youtu.be/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
const plainWithYt = 'Paragraf pertama baca di https://example.com/berita.\n\nhttps://youtu.be/dQw4w9WgXcQ';
const formattedPlain = formatArticleContentToHtml(plainWithYt);
assert.ok(formattedPlain.includes('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'), 'YouTube embed generated');
assert.ok(formattedPlain.includes('href="https://example.com/berita"'), 'inline URL auto-linked');

const richWithYt = '<p>Pengantar berita.</p><p>https://www.youtube.com/watch?v=dQw4w9WgXcQ</p>';
const formattedRich = formatArticleContentToHtml(richWithYt);
assert.ok(formattedRich.includes('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'), 'Rich HTML YouTube embed generated');

// 4. Session token signing & tamper rejection
const token = encodeSessionToken(42, 3600);
const decoded = decodeSessionToken(token);
assert.equal(decoded?.uid, 42, 'valid token decodes user id');
assert.equal(decodeSessionToken(`${token}tampered`), null, 'tampered token rejected');
assert.equal(decodeSessionToken(encodeSessionToken(42, -10)), null, 'expired token rejected');

// 5. Slug & Indonesian Date
assert.equal(slugify('Berita Terbaru: UKMPK UNESA 2026!'), 'berita-terbaru-ukmpk-unesa-2026');
const fixedDate = new Date('2026-12-08T12:30:00Z'); // 19:30 WIB
assert.equal(formatHeaderDate(fixedDate), 'Selasa, 08 Desember 2026');
assert.equal(formatArticleDateTime(fixedDate), '08 Desember 2026, 19:30');
assert.equal(diffForHumansId(new Date(fixedDate.getTime() - 120_000), fixedDate), '2 menit yang lalu');

console.log('ALL LIB CHECKS PASSED');
