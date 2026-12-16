import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { ContactForm } from "@/components/marketing/ContactForm";
import { PageArt } from "@/components/marketing/PageArt";

export const metadata = pageMeta("Contact us", `Contact ${brand.name} about the product, an account, or a question.`, "/contact");

export default function ContactPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">Contact us</h1>
        <p className="mt-4">
          Use this page for a product question, an account question, or a note about {brand.name}, or email{" "}
          <a href={`mailto:${brand.contactEmail}`} className="font-semibold text-[var(--blue)]">
            {brand.contactEmail}
          </a>
          . Include the email you use to sign in if the question is about an account.
        </p>
        <PageArt src="/brand/page-contact.jpg" alt="A clay contact scene with a phone, a message form, and a person holding a phone" />
        <ContactForm />
        <p className="mt-6 text-sm">
          Read the <Link href="/privacy" className="font-semibold text-[var(--blue)]">privacy policy</Link>
          {" and "}
          <Link href="/terms" className="font-semibold text-[var(--blue)]">terms & conditions</Link>
          {" before you send account details."}
        </p>
      </article>
    </PublicShell>
  );
}
