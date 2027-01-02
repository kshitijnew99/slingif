import { brand } from "@/lib/brand";

export function HeroCloud() {
  return (
    <img
      src={brand.heroSky}
      alt=""
      aria-hidden="true"
      width={2048}
      height={1152}
      decoding="async"
      className="hero-cloud pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75 max-md:object-top"
    />
  );
}

export function SectionCloud({ strong = false }: { strong?: boolean }) {
  return (
    <img
      src={strong ? brand.cloudBandStrong : brand.cloudBand}
      alt=""
      aria-hidden="true"
      width={2112}
      height={1168}
      loading="lazy"
      decoding="async"
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center max-md:object-top ${strong ? "opacity-[0.35]" : ""}`}
    />
  );
}
