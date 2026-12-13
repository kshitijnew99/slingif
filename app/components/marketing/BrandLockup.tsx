import { brand } from "@/lib/brand";

export function BrandLockup({ className = "", markClassName = "h-7 w-7" }: { className?: string; markClassName?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <img src={brand.logo} alt="" width={28} height={28} className={markClassName} />
      <span>{brand.name}</span>
    </span>
  );
}
