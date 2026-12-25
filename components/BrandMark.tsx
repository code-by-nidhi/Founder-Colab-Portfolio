import type { Brand } from "@/lib/brands";

type Props = { brand: Brand; className: string; style?: React.CSSProperties };

// A brand's logo (transparent, no backing), or its initials when it has no logo.
// Decorative: the brand's name is always written next to it.
export default function BrandMark({ brand, className, style }: Props) {
  if (!brand.logo) {
    return (
      <span className={className} style={style} aria-hidden>
        {brand.mark}
      </span>
    );
  }
  return (
    <span className={`${className} has-logo`} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={brand.logo} alt="" />
    </span>
  );
}
