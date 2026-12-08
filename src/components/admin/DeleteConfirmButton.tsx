'use client';

import { useEffect, useRef, useState, useTransition } from 'react';

export function DeleteConfirmButton({
  itemType,
  itemName,
  onConfirm,
  className = 'text-red-600 hover:text-red-800',
  label = 'Hapus',
}: {
  itemType: string;
  itemName: string;
  onConfirm: () => Promise<void>;
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('overflow-hidden');
    cancelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isPending) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('overflow-hidden');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, isPending]);

  const handleConfirm = () => {
    startTransition(async () => {
      await onConfirm();
      setOpen(false);
    });
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className} title={label}>
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 px-4 py-6 backdrop-blur-sm transition-opacity duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isPending) setOpen(false);
          }}
        >
          <div
            className="w-full max-w-md border border-slate-200 bg-white shadow-2xl transition duration-200"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-confirm-title"
            aria-describedby="delete-confirm-description"
          >
            <div className="h-1 w-full bg-gradient-to-r from-ukm-merah via-ukm-kuning to-ukm-hijau" />
            <div className="p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-ukm-merah">
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                    <path
                      d="M12 8v5m0 3h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-600">
                    Konfirmasi tindakan
                  </p>
                  <h2
                    id="delete-confirm-title"
                    className="mt-1 text-xl font-extrabold text-ink-900"
                  >
                    Hapus {itemType}?
                  </h2>
                  <p
                    id="delete-confirm-description"
                    className="mt-2 text-sm leading-relaxed text-slate-600"
                  >
                    Tindakan ini tidak dapat dibatalkan.
                  </p>
                  {itemName.trim() !== '' && (
                    <p className="mt-3 break-words border-l-2 border-ukm-merah bg-red-50 px-3 py-2 text-sm font-semibold text-ink-900">
                      {itemName}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => !isPending && setOpen(false)}
                  className="-mr-2 -mt-2 rounded p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Tutup dialog"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                    <path
                      d="m6 6 12 12M18 6 6 18"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  ref={cancelRef}
                  type="button"
                  disabled={isPending}
                  onClick={() => setOpen(false)}
                  className="border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleConfirm}
                  className="inline-flex items-center justify-center gap-2 bg-ukm-merah px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-ukm-merah focus:ring-offset-2 disabled:opacity-60"
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                    <path
                      d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {isPending ? 'Menghapus...' : 'Ya, hapus'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
