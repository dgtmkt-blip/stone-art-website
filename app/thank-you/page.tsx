import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Thank You",
  robots: { index: false, follow: true },
};

export default function ThankYouPage() {
  return (
    <section className="flex min-h-[70vh] items-center bg-stone-900 pb-20 pt-40 text-stone-50 md:pb-28 md:pt-48">
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-10">
        <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.24em] text-ember-light">
          Enquiry received
        </p>
        <h1 className="max-w-2xl text-[clamp(34px,5vw,58px)] font-normal">
          Thank you for your enquiry
        </h1>
        <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-stone-300">
          We have received your message. Our team will get back to you shortly.
        </p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/products"
            className="inline-flex items-center justify-center bg-stone-50 px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.12em] text-stone-900 transition-colors hover:bg-ember hover:text-stone-50"
          >
            Explore Products
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center border border-stone-300 px-7 py-4 text-[13px] font-semibold uppercase tracking-[0.12em] text-stone-50 transition-colors hover:border-ember hover:text-ember"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
