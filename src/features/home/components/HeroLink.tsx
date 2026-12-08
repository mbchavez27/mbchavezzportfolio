import type { ReactNode } from "react";
import { Link } from "react-router";
import { useHoverScramble } from "@/lib/use-hover-scramble";

type Target = { readonly to: string } | { readonly href: string };

type Props = Target & {
  readonly label: string;
  /** Read by screen readers instead of the label, e.g. to say the link opens a new tab. */
  readonly ariaLabel?: string;
  readonly icon?: ReactNode;
};

const linkClass =
  "relative flex items-center gap-2 text-zinc-400 hover:text-white focus-visible:text-white transition-colors duration-200 group";

/**
 * A hero link: hovering or focusing it decodes the label again in place, grows a maroon underline,
 * and, for links that leave the site, shows a small footnote-style arrow. Nothing changes width.
 */
export default function HeroLink({ label, ariaLabel, icon, ...target }: Props) {
  const { text, handlers } = useHoverScramble(label);
  const isExternal = "href" in target;

  const content = (
    <>
      {icon}
      <span className="relative font-body font-light text-sm tracking-wide">
        <span aria-hidden>{text}</span>
        {isExternal && (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-2 text-[10px] text-primary opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200"
          >
            ↗
          </span>
        )}
        <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-primary group-hover:w-full group-focus-visible:w-full transition-all duration-200" />
      </span>
    </>
  );

  return isExternal ? (
    <a href={target.href} target="_blank" rel="noreferrer" aria-label={ariaLabel ?? `${label} (opens in new tab)`} className={linkClass} {...handlers}>
      {content}
    </a>
  ) : (
    <Link to={target.to} aria-label={ariaLabel ?? label} className={linkClass} {...handlers}>
      {content}
    </Link>
  );
}
