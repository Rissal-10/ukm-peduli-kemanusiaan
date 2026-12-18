'use client';

import { useEffect, useRef } from 'react';
import { MAX_IMAGES_PER_ARTICLE, uploadSatuGambarKeR2 } from '@/lib/uploadImage';

type QuillInstance = {
  root: HTMLElement;
  getText: () => string;
  getLength: () => number;
  getSelection: (focus?: boolean) => { index: number } | null;
  setSelection: (index: number) => void;
  setText: (text: string) => void;
  setContents: (delta: unknown, source?: string) => void;
  insertEmbed: (index: number, type: string, value: string) => void;
  focus: () => void;
  on: (event: string, handler: () => void) => void;
  getModule: (name: string) => { addHandler: (name: string, fn: () => void) => void };
  clipboard: { convert: (input: { html: string }) => unknown };
};

type QuillCtor = {
  new (el: HTMLElement, options: unknown): QuillInstance;
  import: (path: string) => { whitelist: string[] };
  register: (attributor: unknown, overwrite?: boolean) => void;
};

declare global {
  interface Window {
    Quill?: QuillCtor;
    __ukmpkQuill?: QuillInstance;
  }
}

const QUILL_CSS_ID = 'ukmpk-quill-snow-css';
const QUILL_JS_ID = 'ukmpk-quill-js';
const QUILL_CSS_URL = 'https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.snow.css';
const QUILL_JS_URL = 'https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.js';

function ensureQuillAssets(): Promise<QuillCtor> {
  return new Promise((resolve, reject) => {
    if (!document.getElementById(QUILL_CSS_ID)) {
      const link = document.createElement('link');
      link.id = QUILL_CSS_ID;
      link.rel = 'stylesheet';
      link.href = QUILL_CSS_URL;
      document.head.appendChild(link);
    }

    if (window.Quill) {
      resolve(window.Quill);
      return;
    }

    const existingScript = document.getElementById(QUILL_JS_ID) as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener('load', () => {
        if (window.Quill) resolve(window.Quill);
        else reject(new Error('Quill gagal dimuat'));
      });
      existingScript.addEventListener('error', () => reject(new Error('Gagal memuat Quill')));
      return;
    }

    const script = document.createElement('script');
    script.id = QUILL_JS_ID;
    script.src = QUILL_JS_URL;
    script.async = true;
    script.onload = () => {
      if (window.Quill) resolve(window.Quill);
      else reject(new Error('Quill gagal dimuat'));
    };
    script.onerror = () => reject(new Error('Gagal memuat Quill'));
    document.head.appendChild(script);
  });
}

function decodeHtmlIfEscaped(raw: string): string {
  const text = raw.trim();
  if (!text) return '';
  if (text.includes('<') || !text.includes('&lt;')) return text;
  const el = document.createElement('textarea');
  el.innerHTML = text;
  return el.value;
}

export function RichEditor({
  initialValue = '',
  onChange,
}: {
  initialValue?: string;
  onChange: (html: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<QuillInstance | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    let cancelled = false;

    const mount = async () => {
      const container = containerRef.current;
      if (!container) return;

      try {
        const Quill = await ensureQuillAssets();
        if (cancelled || !containerRef.current) return;

        // Bersihkan DOM jika strict mode me-remount
        container.innerHTML = '';
        const editorHost = document.createElement('div');
        editorHost.id = 'quill-editor';
        editorHost.className = 'min-h-[280px] text-base text-gray-900';
        container.appendChild(editorHost);

        try {
          const Size = Quill.import('attributors/style/size');
          Size.whitelist = ['11px', '12px', '14px', '16px', '18px', '20px', '24px'];
          Quill.register(Size, true);
        } catch {
          // Abaikan jika sudah terdaftar
        }

        const quill = new Quill(editorHost, {
          theme: 'snow',
          placeholder: 'Tulis isi artikel di sini…',
          modules: {
            toolbar: [
              [{ size: ['11px', '12px', '14px', false, '18px', '20px', '24px'] }],
              ['bold', 'italic', 'underline'],
              [{ list: 'ordered' }, { list: 'bullet' }],
              ['link', 'image'],
              ['clean'],
            ],
          },
        });

        const sync = () => {
          const html = quill.root.innerHTML;
          const plain = quill.getText().trim();
          const hasImage = /<img\b/i.test(html);
          if ((plain === '' && !hasImage) || html === '<p><br></p>') {
            onChangeRef.current('');
          } else {
            onChangeRef.current(html);
          }
        };

        const toolbar = quill.getModule('toolbar');
        toolbar.addHandler('image', () => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/jpeg,image/png,image/gif,image/webp';
          input.onchange = async () => {
            const file = input.files?.[0];
            if (!file) return;

            // Batas: maksimal 3 gambar di dalam isi artikel (sesuai panduan UKM)
            const currentImages = quill.root.querySelectorAll('img').length;
            if (currentImages >= MAX_IMAGES_PER_ARTICLE) {
              alert('Maksimal 3 gambar di dalam isi artikel. Hapus gambar lama sebelum menambah yang baru.');
              return;
            }

            const range = quill.getSelection(true);
            const index = range ? range.index : quill.getLength();

            try {
              const url = await uploadSatuGambarKeR2(file);
              quill.insertEmbed(index, 'image', url);
              quill.setSelection(index + 1);
              sync();
            } catch (err) {
              alert(
                err instanceof Error
                  ? err.message
                  : 'Gagal mengunggah gambar. Format JPEG/PNG/GIF/WebP, maksimal 3MB.'
              );
            }
          };
          input.click();
        });

        const decoded = decodeHtmlIfEscaped(initialValue).replace(/\uFEFF/g, '');
        if (decoded) {
          if (/<[^>]+>/.test(decoded)) {
            const delta = quill.clipboard.convert({ html: decoded });
            quill.setContents(delta, 'silent');
          } else {
            quill.setText(decoded);
          }
        }
        sync();

        quill.on('text-change', sync);
        quillRef.current = quill;
        window.__ukmpkQuill = quill;
      } catch (err) {
        console.error('Quill init error:', err);
      }
    };

    mount();

    return () => {
      cancelled = true;
      quillRef.current = null;
    };
  }, [initialValue]);

  return (
    <div className="rich-editor-wrap">
      <div
        ref={containerRef}
        className="overflow-hidden rounded-lg border border-gray-300 bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20"
      >
        <div className="min-h-[280px] p-4 text-sm text-gray-400">Memuat editor...</div>
      </div>
      <p className="mt-2 text-sm text-gray-500">
        Toolbar: <strong>ukuran font</strong> (11–12px untuk sumber/keterangan gambar), tebal,
        miring, garis bawah, list, tautan, dan <strong>gambar</strong> (ikon foto). Untuk YouTube,
        paste link di baris terpisah. Gambar: JPEG/PNG/GIF/WebP, maks. 3MB (otomatis dikompres ke WebP).
      </p>
    </div>
  );
}
