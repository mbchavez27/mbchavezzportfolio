import { useState } from "react";
import { FileText } from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useScrambledText } from "@/lib/use-scrambled-text";
import type { CvVariant } from "../domain/home.domain";

const HOVER_SCRAMBLE_MS = 450;

function Variant({ variant }: { variant: CvVariant }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  // Bumped on each hover or focus, so the name decodes again in place.
  const [replayCount, setReplayCount] = useState(0);
  const scrambled = useScrambledText(variant.name, HOVER_SCRAMBLE_MS, replayCount);
  const replay = () => {
    if (!prefersReducedMotion) setReplayCount((count) => count + 1);
  };

  return (
    <a
      href={variant.href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${variant.label} (opens in new tab)`}
      onPointerEnter={replay}
      onFocus={replay}
      className="relative text-zinc-400 hover:text-white focus-visible:text-white transition-colors duration-200 group"
    >
      <span aria-hidden>{scrambled}</span>
      {/* A footnote-style mark, absolutely placed so the row never shifts. */}
      <span
        aria-hidden
        className="absolute -top-1.5 -right-2 text-[10px] text-primary opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200"
      >
        ↗
      </span>
      <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-primary group-hover:w-full group-focus-visible:w-full transition-all duration-200" />
    </a>
  );
}

/** One "CV" entry with its variants side by side; hovering a variant decodes its name again. */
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
          <Variant variant={variant} />
        </span>
      ))}
    </span>
  );
}
