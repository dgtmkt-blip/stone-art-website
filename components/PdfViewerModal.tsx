"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface Props {
  label: string;
  file: string;
  onClose: () => void;
  /** Called when the user clicks the Download button inside the viewer. */
  onDownload?: () => void;
  /** Human-readable size label shown next to the Download button. */
  sizeLabel?: string;
}

/**
 * On-screen popup that embeds the PDF in an iframe so users can read it inline
 * before deciding to download. Rendered through a React portal into
 * document.body so a transformed ancestor (e.g. the Reveal animation) can't
 * trap the fixed overlay inside its own containing block.
 */
export function PdfViewerModal({ label, file, onClose, onDownload, sizeLabel }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-stone-950/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${label} — PDF preview`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <header className="flex items-center justify-between gap-6 border-b border-stone-800 bg-stone-950/90 px-5 py-4 text-stone-50">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ember-light">
            Preview
          </p>
          <h2 className="truncate font-display text-[18px]">{label}</h2>
        </div>
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          {onDownload && (
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center bg-stone-50 px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-900 transition-colors hover:bg-ember hover:text-stone-50"
            >
              Download
              {sizeLabel && (
                <span className="ml-2 text-[10px] font-normal text-stone-500">
                  PDF · {sizeLabel}
                </span>
              )}
            </button>
          )}
          <a
            href={file}
            target="_blank"
            rel="noopener"
            className="hidden text-[12px] font-semibold uppercase tracking-[0.08em] text-stone-200 hover:text-stone-50 sm:inline"
          >
            Open in new tab ↗
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="p-2 text-stone-200 hover:text-stone-50"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </header>
      <div className="flex-1 bg-stone-900">
        <iframe
          src={`${file}#toolbar=1&navpanes=0`}
          title={`${label} — PDF preview`}
          className="h-full w-full border-0"
        />
      </div>
    </div>,
    document.body
  );
}
