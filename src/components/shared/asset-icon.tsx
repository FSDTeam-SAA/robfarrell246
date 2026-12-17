/** Static SVG exported from the Figma file, shown at its own size. */
export function AssetIcon({ name, size = 20, className }: { name: string; size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/assets/icons/${name}.svg`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={className}
      style={{ width: size, height: size, flexShrink: 0 }}
    />
  );
}

/** Same icon painted in the current text colour (active / hover states). */
export function MaskIcon({ name, size = 20, className = "" }: { name: string; size?: number; className?: string }) {
  const url = `url(/assets/icons/${name}.svg) center / contain no-repeat`;
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{ width: size, height: size, mask: url, WebkitMask: url }}
    />
  );
}
