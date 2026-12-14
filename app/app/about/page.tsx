import Link from "next/link";
import { PublicShell } from "@/components/marketing/PublicChrome";
import { pageMeta } from "@/lib/page-meta";
import { brand } from "@/lib/brand";
import { PageArt } from "@/components/marketing/PageArt";

export const metadata = pageMeta("About us", `${brand.name} helps freelancers find local businesses without websites and prepare a demo-first pitch.`, "/about");

export default function AboutPage() {
  return (
    <PublicShell>
      <article className="mx-auto max-w-3xl px-4 py-16 text-base leading-relaxed text-[var(--body)] sm:px-6">
        <h1 className="font-display text-4xl text-[var(--ink)]">About us</h1>
        <p className="mt-4">{brand.name} is built for freelancers who sell websites to local businesses. It helps you find shops that already have reviews, see the website gap, and leave with a demo and a draft you can send yourself.</p>
        <PageArt src="/brand/page-about.jpg" alt="A clay figure presenting an about board for local shops" />
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">What the product does</h2>
        <p className="mt-2">You choose a niche and a city. The workspace finds public local listings, audits websites, ranks prospects, drafts a site prompt, and prepares outreach for WhatsApp, email, or Instagram.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">Who it is for</h2>
        <p className="mt-2">It is for people who want a short list for one niche and one city, such as dentists, salons, clinics, spas, gyms, restaurants, cafes, lawyers, doctors, and coaching institutes.</p>
        <h2 className="mt-8 font-display text-2xl text-[var(--ink)]">How outreach works</h2>
        <p className="mt-2">Messages stay drafts. You review them and decide whether to send them. Hosting for a demo site stays with you.</p>
        <p className="mt-6">
          <Link href="/contact" className="font-semibold text-[var(--blue)]">Contact us</Link>
          {" · "}
          <Link href="/signup" className="font-semibold text-[var(--blue)]">Start free</Link>
        </p>
      </article>
    </PublicShell>
  );
}
