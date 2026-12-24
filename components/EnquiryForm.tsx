"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CountrySelect } from "@/components/CountrySelect";
import { PhoneCountryPicker } from "@/components/PhoneCountryPicker";
import { findCountryByName, type Country } from "@/lib/data/countries";
import { buildContextualMessage, submitEnquiry, submitLead } from "@/lib/api";

/**
 * Shared enquiry form used by /contact and product detail pages. Submits to
 * the site's own /api/* routes (served by the Cloudflare Worker), which write
 * to Neon and fire admin + prospect notification emails via Resend.
 *
 * - Contact page (`variant="contact"`) writes to the dedicated `leads`
 *   table, which has real columns for city/country/subject.
 * - Product-detail enquiries write to the older `inquiries` table, which
 *   has no dedicated columns for product context, so it gets folded into
 *   the `message` field as a labelled line instead.
 */

type Variant = "contact" | "product";

interface EnquiryFormProps {
  variant: Variant;
  source: string;
  product?: { name: string; productCode: string };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_COUNTRY = findCountryByName("India") ?? null;

type Status = "idle" | "submitting" | "success" | "error";

export function EnquiryForm({ variant, source, product }: EnquiryFormProps) {
  const isContact = variant === "contact";
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  // Contact variant starts empty so the visitor must pick a country; product
  // variant keeps the India default since it has no Country field and the
  // value is only used for the phone-code pre-fill.
  const [country, setCountry] = useState<Country | null>(isContact ? null : DEFAULT_COUNTRY);

  // The phone's country code is its own independent dropdown. It starts
  // synced to the Country field above, but once someone picks a different
  // code here directly, it stops following Country — tracked via `phoneCodeCustomized`.
  const [phoneCountry, setPhoneCountry] = useState<Country | null>(DEFAULT_COUNTRY);
  const [phoneCodeCustomized, setPhoneCodeCustomized] = useState(false);

  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    city: "",
    subject: "",
    message: "",
  });
  const [touched, setTouched] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);

  function update<K extends keyof typeof values>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function handleCountryChange(next: Country) {
    setCountry(next);
    if (!phoneCodeCustomized) {
      setPhoneCountry(next);
    }
  }

  function handlePhoneCountryChange(next: Country) {
    setPhoneCountry(next);
    setPhoneCodeCustomized(true);
  }

  const emailValue = values.email.trim();
  const nameError = touched && !values.name.trim() ? "Name is required." : null;
  const messageError = touched && !values.message.trim() ? "Please tell us about your requirement." : null;
  const emailError =
    isContact && touched && !emailValue
      ? "Email is required."
      : (touched || emailTouched) && emailValue && !EMAIL_PATTERN.test(emailValue)
      ? "Enter a valid email address."
      : null;
  const countryError = isContact && touched && !country ? "Please select your country." : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setEmailTouched(true);

    // Check values directly — `touched` has not re-rendered yet on the first
    // click, so we cannot rely on the derived *Error strings above.
    if (!values.name.trim() || !values.message.trim()) return;
    if (emailValue && !EMAIL_PATTERN.test(emailValue)) return;
    if (isContact && (!emailValue || !country)) return;

    setStatus("submitting");
    setError(null);

    const phoneDigits = values.phone.trim();
    const fullPhone = phoneDigits ? `+${phoneCountry?.dialCode ?? ""} ${phoneDigits}`.trim() : "";

    try {
      if (variant === "contact") {
        await submitLead({
          name: values.name.trim(),
          email: values.email.trim() || undefined,
          phone: fullPhone || undefined,
          company: values.company.trim() || undefined,
          city: values.city.trim() || undefined,
          country: country?.name,
          subject: values.subject.trim() || undefined,
          message: values.message.trim(),
          source,
        });
        // Redirect to /thank-you. Use replace() so the Back button does not
        // return the visitor to the form that was just submitted. The button
        // stays disabled until navigation unmounts this component, which
        // prevents double-submits.
        router.replace("/thank-you");
        return;
      } else {
        const fullMessage = buildContextualMessage(
          [product && `Product enquiry: ${product.name} (${product.productCode})`],
          values.message
        );

        await submitEnquiry({
          name: values.name.trim(),
          email: values.email.trim() || undefined,
          phone: fullPhone || undefined,
          company: values.company.trim() || undefined,
          message: fullMessage,
          source,
        });
      }
      setStatus("success");
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again, or contact us directly by phone.");
    }
  }

  if (status === "success") {
    return (
      <div className="border border-stone-300 bg-stone-50 px-6 py-10 text-center" role="status">
        <p className="font-display text-[22px] text-stone-900">Thank you — received.</p>
        <p className="mt-2 text-[15px] text-stone-600">
          Our team will get back to you shortly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {product && (
        <div className="border border-stone-300 bg-stone-50 px-4 py-3 text-[14px] text-stone-700">
          Enquiring about <strong className="font-semibold">{product.name}</strong> ({product.productCode})
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Name *" error={nameError}>
          <input
            type="text"
            value={values.name}
            onChange={(e) => update("name", e.target.value)}
            className={inputClass(!!nameError)}
            autoComplete="name"
          />
        </Field>
        <Field label="Company">
          <input
            type="text"
            value={values.company}
            onChange={(e) => update("company", e.target.value)}
            className={inputClass(false)}
            autoComplete="organization"
          />
        </Field>

        {variant === "contact" && (
          <>
            <Field label="City">
              <input
                type="text"
                value={values.city}
                onChange={(e) => update("city", e.target.value)}
                className={inputClass(false)}
                autoComplete="address-level2"
              />
            </Field>
            <Field label="Country *" error={countryError}>
              <CountrySelect
                id="enquiry-country"
                value={country}
                onChange={handleCountryChange}
                hasError={!!countryError}
              />
            </Field>
          </>
        )}

        <Field label={isContact ? "Email *" : "Email"} error={emailError}>
          <input
            type="email"
            value={values.email}
            onChange={(e) => update("email", e.target.value)}
            onBlur={() => setEmailTouched(true)}
            className={inputClass(!!emailError)}
            autoComplete="email"
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Phone">
          <div className="flex items-center gap-3 border border-stone-300 bg-white px-4 py-3 transition-colors focus-within:border-stone-900">
            <PhoneCountryPicker value={phoneCountry} onChange={handlePhoneCountryChange} />
            <span aria-hidden className="h-5 w-px bg-stone-200" />
            <input
              type="tel"
              value={values.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="98765 43210"
              className="w-full text-[15px] text-stone-900 outline-none"
              autoComplete="tel-national"
            />
          </div>
        </Field>

        {variant === "contact" && (
          <Field label="Subject" className="sm:col-span-2">
            <input
              type="text"
              value={values.subject}
              onChange={(e) => update("subject", e.target.value)}
              className={inputClass(false)}
            />
          </Field>
        )}
      </div>

      <Field label="Message *" error={messageError}>
        <textarea
          value={values.message}
          onChange={(e) => update("message", e.target.value)}
          rows={5}
          className={`${inputClass(!!messageError)} resize-y`}
          placeholder="Tell us about your project — finishes, quantity, location, timeline…"
        />
      </Field>

      {status === "error" && error && (
        <p className="text-[14px] text-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex w-full items-center justify-center bg-stone-900 px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.12em] text-stone-50 transition-colors hover:bg-ember disabled:opacity-60 sm:w-auto"
      >
        {status === "submitting" ? "Sending…" : "Send Enquiry"}
      </button>
    </form>
  );
}

function Field({
  label,
  error,
  className = "",
  children,
}: {
  label: string;
  error?: string | null;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.1em] text-stone-500">
        {label}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-[13px] text-error">{error}</span>}
    </label>
  );
}

function inputClass(hasError: boolean) {
  return `w-full border bg-white px-4 py-3 text-[15px] text-stone-900 transition-colors focus:border-stone-900 ${
    hasError ? "border-error" : "border-stone-300"
  }`;
}
