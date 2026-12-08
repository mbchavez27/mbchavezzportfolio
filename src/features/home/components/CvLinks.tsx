import { FileText } from "lucide-react";
import HeroLink from "./HeroLink";
import type { CvVariant } from "../domain/home.domain";

/** One "CV" entry with its variants side by side, each a hero link. */
export default function CvLinks({ variants }: { variants: readonly CvVariant[] }) {
  return (
    <span className="flex items-center gap-2 font-body font-light text-sm tracking-wide">
      <span className="flex items-center gap-2 text-zinc-400">
        <FileText size={14} aria-hidden />
        CV
      </span>
      {variants.map((variant, index) => (
        <span key={variant.href} className="flex items-center gap-2.5">
          {index > 0 && <span aria-hidden className="text-zinc-600">/</span>}
          <HeroLink label={variant.name} ariaLabel={`${variant.label} (opens in new tab)`} href={variant.href} />
        </span>
      ))}
    </span>
  );
}
