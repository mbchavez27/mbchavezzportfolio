import { useEffect, useRef, useState } from "react";
import { randomGlyph } from "@/lib/glyphs";

const GLYPH_REFRESH_MS = 45;
/**
 * Returns `target`, but when it changes the text decodes into it: each character flickers
 * through random glyphs and settles roughly left to right. Changing `replayKey` decodes the same
 * text again, for a hover effect that keeps the text's width.
 */
export function useScrambledText(target: string, durationMs = 1100, replayKey = 0): string {
  const [display, setDisplay] = useState(target);
  // Only advanced once a scramble finishes, so an interrupted run (or StrictMode's re-run) restarts from settled text.
  const settledRef = useRef(target);
  const settledReplayRef = useRef(replayKey);

  useEffect(() => {
    const from = settledRef.current;
    if (from === target && settledReplayRef.current === replayKey) return;

    const length = Math.max(from.length, target.length);
    const revealAt = Array.from({ length }, (_, i) => (i / length) * 0.65 + Math.random() * 0.35);
    const start = performance.now();
    let lastRefresh = -Infinity;
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      if (now - lastRefresh >= GLYPH_REFRESH_MS || progress === 1) {
        lastRefresh = now;
        const text = revealAt.map((revealPoint, i) => {
          const settledChar = target.charAt(i);
          return progress >= revealPoint || settledChar === " " ? settledChar : randomGlyph();
        });
        setDisplay(text.join(""));
      }
      if (progress < 1) frame = requestAnimationFrame(tick);
      else {
        settledRef.current = target;
        settledReplayRef.current = replayKey;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs, replayKey]);

  return display;
}
