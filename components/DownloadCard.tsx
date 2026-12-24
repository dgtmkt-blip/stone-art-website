"use client";

import { useState } from "react";
import { DownloadFormModal } from "@/components/DownloadFormModal";
import { PdfViewerModal } from "@/components/PdfViewerModal";
import type { DownloadableFile } from "@/lib/data/downloads";

interface Props {
  file: DownloadableFile;
  /** Issuer / short category label shown above the title (e.g. "European Conformity"). */
  eyebrow?: string;
  /** source string to log, e.g. "download:certification". */
  source: string;
  /** Compact mode: smaller padding and typography, suitable for 3-4 column grids. */
  compact?: boolean;
}

type OpenModal = "view" | "form" | null;

export function DownloadCard({ file, eyebrow, source, compact = false }: Props) {
  const [open, setOpen] = useState<OpenModal>(null);

  const pad = compact ? "p-5" : "p-7";
  const titleSize = compact ? "text-[16px]" : "text-[22px]";
  const descSize = compact ? "text-[12px]" : "text-[14px]";
  const btnPad = compact ? "px-3.5 py-2" : "px-5 py-2.5";
  const btnText = compact ? "text-[11px]" : "text-[12px]";

  return (
    <>
      <div className="flex h-full flex-col overflow-hidden bg-stone-50 shadow-[0_1px_3px_rgba(25,21,16,0.06)]">
        <button
          type="button"
          onClick={() => setOpen("view")}
          className="group relative block aspect-[4/3] overflow-hidden bg-stone-200"
          aria-label={`Preview ${file.label}`}
        >
          <img
            src={file.thumb}
            alt={`First page of ${file.label}`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-900/15 to-transparent" />
        </button>
        <div className={`flex flex-1 flex-col ${pad}`}>
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ember">
              {eyebrow}
            </p>
          )}
          <h3 className={`mt-2 font-display leading-snug text-stone-900 ${titleSize}`}>
            {file.label}
          </h3>
          <p className={`mt-2 flex-1 leading-relaxed text-stone-600 ${descSize}`}>
            {file.description}
          </p>
          <div className={`mt-5 flex flex-wrap items-center gap-2 border-t border-stone-200 ${compact ? "pt-4" : "pt-5"}`}>
            <button
              type="button"
              onClick={() => setOpen("view")}
              className={`inline-flex items-center border border-stone-300 font-semibold uppercase tracking-[0.1em] text-stone-800 transition-colors hover:border-stone-900 hover:text-stone-900 ${btnPad} ${btnText}`}
            >
              View
            </button>
            <button
              type="button"
              onClick={() => setOpen("form")}
              className={`inline-flex items-center bg-stone-900 font-semibold uppercase tracking-[0.1em] text-stone-50 transition-colors hover:bg-ember ${btnPad} ${btnText}`}
            >
              Download
            </button>
            <span className="ml-auto text-[10px] uppercase tracking-[0.08em] text-stone-400">
              PDF · {file.sizeLabel}
            </span>
          </div>
        </div>
      </div>

      {open === "view" && (
        <PdfViewerModal
          label={file.label}
          file={file.file}
          sizeLabel={file.sizeLabel}
          onClose={() => setOpen(null)}
          onDownload={() => setOpen("form")}
        />
      )}
      {open === "form" && (
        <DownloadFormModal file={file} source={source} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
