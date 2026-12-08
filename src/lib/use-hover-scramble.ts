import { useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useScrambledText } from "@/lib/use-scrambled-text";

const HOVER_SCRAMBLE_MS = 450;

/**
 * Text that decodes again in place each time its element is hovered or focused. Spread `handlers`
 * onto the element and render `text`. Reduced motion leaves the text still.
 */
export function useHoverScramble(label: string) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [replayCount, setReplayCount] = useState(0);
  const text = useScrambledText(label, HOVER_SCRAMBLE_MS, replayCount);
  const replay = () => {
    if (!prefersReducedMotion) setReplayCount((count) => count + 1);
  };
  return { text, handlers: { onPointerEnter: replay, onFocus: replay } } as const;
}
