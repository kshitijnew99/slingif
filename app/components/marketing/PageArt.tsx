export function PageArt({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <img
      src={src}
      alt={alt}
      width={1920}
      height={1280}
      loading="lazy"
      decoding="async"
      className={`mt-6 h-auto w-full object-contain ${className}`.trim()}
    />
  );
}
