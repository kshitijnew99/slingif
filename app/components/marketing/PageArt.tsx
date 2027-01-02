export function PageArt({
  src,
  alt,
  width = 1920,
  height = 1280,
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
}) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`mt-6 h-auto w-full object-contain ${className}`.trim()}
    />
  );
}
