"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { PhoneCountryPicker } from "@/components/PhoneCountryPicker";
import { findCountryByName, type Country } from "@/lib/data/countries";
import type { DownloadableFile } from "@/lib/data/downloads";
import { submitDownloadRequest } from "@/lib/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_COUNTRY = findCountryByName("India") ?? null;

type Status = "idle" | "submitting" | "error";

interface Props {
  file: DownloadableFile;
  /** Where this request originated — logged to `source`, e.g. "download:certification". */
  source: string;
  onClose: () => void;
}

/**
 * Form popup that captures lead info before releasing the download. On submit:
 *   1. Writes a row to `download_requests` (tracked per file_slug).
 *   2. Triggers a browser download of the file via a programmatic anchor.
 *   3. Auto-closes after a short delay.
 */
export function DownloadFormModal({ file, source, onClose }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [phoneCountry, setPhoneCountry] = useState<Country | null>(DEFAULT_COUNTRY);
  const [values, setValues] = useState({ name: "", email: "", phone: "", company: "" });
  const [touched, setTouched] = useState(false);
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

  function update<K extends keyof typeof values>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  const nameError = touched && !values.name.trim() ? "Name is required." : null;
  const emailError =
    touched && (!values.email.trim() || !EMAIL_PATTERN.test(values.email.trim()))
      ? "A valid email is required."
      : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!values.name.trim() || !values.email.trim() || !EMAIL_PATTERN.test(values.email.trim())) {
      return;
    }

    setStatus("submitting");
    setError(null);

    const phoneDigits = values.phone.trim();
    const fullPhone = phoneDigits ? `+${phoneCountry?.dialCode ?? ""} ${phoneDigits}`.trim() : "";

    try {
      await submitDownloadRequest({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: fullPhone || undefined,
        company: values.company.trim() || undefined,
        file_slug: file.slug,
        file_label: file.label,
        source,
      });

      const a = document.createElement("a");
      a.href = file.file;
      a.download = file.file.split("/").pop() ?? "stoneart-download.pdf";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();

      setTimeout(() => onClose(), 600);
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again or contact us for the file.");
    }
  }

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-stone-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-[var(--radius-sm)] bg-stone-50 shadow-[0_24px_60px_rgba(0,0,0,0.4)]">
        <header className="flex items-start justify-between gap-6 border-b border-stone-200 px-7 py-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ember">
              Please share your details
            </p>
            <h3 id="download-form-title" className="mt-1 font-display text-[20px] text-stone-900">
              {file.label}
            </h3>
            <p className="mt-1 text-[12px] text-stone-500">
              PDF · {file.sizeLabel} · Your download will start right after you submit.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 p-2 text-stone-500 hover:text-stone-900"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 overflow-y-auto p-7">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <ModalField label="Name *" error={nameError}>
              <input
                type="text"
                value={values.name}
                onChange={(e) => update("name", e.target.value)}
                autoComplete="name"
                className={inputClass(!!nameError)}
              />
            </ModalField>
            <ModalField label="Company">
              <input
                type="text"
                value={values.company}
                onChange={(e) => update("company", e.target.value)}
                autoComplete="organization"
                className={inputClass(false)}
              />
            </ModalField>
            <ModalField label="Email *" error={emailError}>
              <input
                type="email"
                value={values.email}
                onChange={(e) => update("email", e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                className={inputClass(!!emailError)}
              />
            </ModalField>
            <ModalField label="Phone">
              <div className="flex items-center gap-3 border border-stone-300 bg-white px-4 py-3 focus-within:border-stone-900">
                <PhoneCountryPicker value={phoneCountry} onChange={setPhoneCountry} />
                <span aria-hidden className="h-5 w-px bg-stone-200" />
                <input
                  type="tel"
                  value={values.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="98765 43210"
                  autoComplete="tel-national"
                  className="w-full text-[15px] text-stone-900 outline-none"
                />
              </div>
            </ModalField>
          </div>

          {status === "error" && error && (
            <p role="alert" className="text-[13px] text-error">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-4 border-t border-stone-200 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="text-[13px] font-semibold uppercase tracking-[0.1em] text-stone-600 hover:text-stone-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex items-center bg-stone-900 px-6 py-3.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-stone-50 transition-colors hover:bg-ember disabled:opacity-60"
            >
              {status === "submitting" ? "Preparing…" : "Submit & Download"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

function ModalField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | null;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-stone-500">
        {label}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-[12px] text-error">{error}</span>}
    </label>
  );
}

function inputClass(hasError: boolean) {
  return `w-full border bg-white px-4 py-3 text-[15px] text-stone-900 transition-colors focus:border-stone-900 ${
    hasError ? "border-error" : "border-stone-300"
  }`;
}
