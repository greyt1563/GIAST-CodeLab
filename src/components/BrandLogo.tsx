/** The official GIAST logo (new logo supplied by GIAST on 21 Dec 2026; see public/brand/README.md). Never redrawn or recoloured. */
export const ORG_NAME = 'GIAST — Global Institute for Advanced Science and Technology';

/** Trimmed logo is 219 × 80 px; width follows from height so the aspect ratio is always kept. */
const RATIO = 219 / 80;

export function BrandLogo({ height = 40, className = '' }: { height?: number; className?: string }) {
  const base = import.meta.env.BASE_URL;
  return (
    <picture className={`brand-logo ${className}`.trim()}>
      <source type="image/webp" srcSet={`${base}brand/giast-logo.webp`} />
      <img
        src={`${base}brand/giast-logo.png`}
        srcSet={`${base}brand/giast-logo.png 1x, ${base}brand/giast-logo@2x.png 2x`}
        alt={ORG_NAME}
        width={Math.round(height * RATIO)}
        height={height}
        decoding="async"
      />
    </picture>
  );
}
