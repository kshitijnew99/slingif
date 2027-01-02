import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { PageArt } from "@/components/marketing/PageArt";
import { JsonLd, breadcrumbListSchema } from "@/components/marketing/SeoPageBlocks";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";

export const metadata = pageMeta(
  "Refund & Cancellation Policy",
  `Cancellation and refund terms for ${brand.name} subscriptions billed through Dodo Payments.`,
  "/refund-policy",
  { englishOnly: true },
);

export default function RefundPolicyPage() {
  return (
    <PublicShell bgClassName="bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbListSchema([
              { name: "Home", path: "/" },
              { name: "Refund & Cancellation Policy", path: "/refund-policy" },
            ]),
          ],
        }}
      />
      <main>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">Refund &amp; Cancellation Policy</h1>
        <p className="mt-2 text-sm text-[var(--muted-ink)]">
          Last updated <time dateTime="2026-12-23">23 December 2026</time>
        </p>
        <PageArt
          src="/brand/page-refund-policy.webp"
          width={2000}
          height={1047}
          priority
          alt="A clay shield with a check mark, refund coin, calendar, email, and shop beside a figure holding a slingshot"
        />

        <section className="mt-8">
          <h2 className="font-display text-2xl text-[var(--ink)]">1. Merchant of Record</h2>
          <p className="mt-2">
            Paid subscriptions for {brand.name} (Pro at $19/month or $190/year; Studio at $39/month or $390/year) are processed by{" "}
            <strong>Dodo Payments</strong>, acting as Merchant of Record. Dodo Payments handles checkout, global VAT/GST/sales tax, invoices, receipts, fraud checks, and chargebacks. Dodo Payments appears as the seller of record on your invoice.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-2xl text-[var(--ink)]">2. Subscription cancellation</h2>
          <p className="mt-2">
            You can cancel your subscription at any time from your workspace at{" "}
            <strong className="font-semibold text-[var(--ink)]">Settings → Billing</strong>{" "}
            or through the Dodo Payments customer portal link. Cancellation stops future renewals immediately, and your paid plan remains active until the end of the current paid billing period.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-2xl text-[var(--ink)]">3. Refund requests</h2>
          <p className="mt-2">
            If you believe you were charged in error, experienced a duplicate charge, or would like to request a refund review, email{" "}
            <a href={`mailto:${brand.contactEmail}`} className="font-semibold text-[var(--blue)] hover:underline">
              {brand.contactEmail}
            </a>{" "}
            with the email address on your account and your Dodo Payments invoice or receipt ID. Approved refunds are processed back to the original payment method through Dodo Payments.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-2xl text-[var(--ink)]">4. Failed payments &amp; grace period</h2>
          <p className="mt-2">
            If a renewal payment fails, {brand.name} displays a billing warning banner inside the workspace and keeps access during the grace period while you update your payment method in the Dodo Payments customer portal. If payment is not recovered before the grace period expires, the workspace reverts to the Free plan.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-2xl text-[var(--ink)]">5. Client website fees</h2>
          <p className="mt-2">
            This policy applies solely to {brand.name} software subscriptions. Any website-build fee agreed between you and your own local business clients is handled separately outside {brand.name}.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="font-display text-2xl text-[var(--ink)]">6. Contact support</h2>
          <p className="mt-2">
            For billing, cancellation, or refund questions, contact{" "}
            <a href={`mailto:${brand.contactEmail}`} className="font-semibold text-[var(--blue)] hover:underline">
              {brand.contactEmail}
            </a>{" "}
            or visit our{" "}
            <Link href="/contact" className="font-semibold text-[var(--blue)] hover:underline">
              contact page
            </Link>
            .
          </p>
        </section>
      </article>
      </main>
    </PublicShell>
  );
}
