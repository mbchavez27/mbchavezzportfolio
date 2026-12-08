import { useEffect, useState } from "react";
import { useScrambledText } from "@/lib/use-scrambled-text";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const ROLES = ["AI researcher", "Software engineer", "Technical operator"] as const;
const ROLE_DURATION_MS = 3600;
/**
 * Cycles through the roles one at a time. Screen readers get the full sentence once;
 * visitors who prefer reduced motion see that same sentence, static.
 */
export default function RotatingRoles() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const role = useScrambledText(ROLES[index] ?? ROLES[0]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % ROLES.length), ROLE_DURATION_MS);
    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <>
        AI researcher, software engineer, <br className="hidden lg:inline" />
        and technical operator.
      </>
    );
  }

  return (
    <>
      <span className="sr-only">AI researcher, software engineer, and technical operator.</span>
      {/* min-h holds one line of height so the content below never jumps between roles */}
      <span aria-hidden className="block min-h-[1.375em]">
        {role}
        <span className="text-primary">.</span>
      </span>
    </>
  );
}
