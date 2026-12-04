import { motion } from "motion/react";
import SectionHeading from "@/components/molecules/SectionHeading";
import { revealOnScroll } from "@/lib/motion";
import type { GitHubStats, LanguageShare } from "../domain/github.domain";
import type { StackCategory } from "../domain/projects.domain";
import { GitHubCharts, GitHubFigures, GitHubNote } from "./GitHubActivity";

// One column per category on wide screens.
const LG_COLUMNS: Record<number, string> = { 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" };

// Bands inside the frame are split by a faint accent hairline.
const BAND = "py-6 [&+&]:border-t [&+&]:border-primary/10";

type Props = {
  readonly categories: readonly StackCategory[];
  /** GitHub numbers framed with the stack: figures above it, charts below; left out when unknown. */
  readonly github?: { readonly stats: GitHubStats; readonly languages: readonly LanguageShare[] };
};

/**
 * The technical stack as a CV-style skills matrix (categories side by side, tools listed under each),
 * framed with the GitHub activity that shows it in use.
 */
export default function TechnicalStack({ categories, github }: Props) {
  return (
    <section className="page-container pb-16">
      <SectionHeading number="2" title="Technical Stack" />

      <div className="border-t-2 border-zinc-900 border-b border-b-zinc-300">
        {github && (
          <motion.div {...revealOnScroll({ y: 12, duration: 0.45 })} className={BAND}>
            <GitHubFigures stats={github.stats} />
          </motion.div>
        )}

        <div className={`grid grid-cols-1 sm:grid-cols-2 ${LG_COLUMNS[categories.length] ?? "lg:grid-cols-4"} gap-x-8 gap-y-8 ${BAND}`}>
          {categories.map((category, i) => (
            <motion.div
              key={category.label}
              {...revealOnScroll({ y: 12, delay: i * 0.06, duration: 0.45 })}
              className="border-l border-primary/20 pl-4"
            >
              <h3 className="font-body font-semibold text-zinc-900 [font-variant:small-caps] tracking-wide mb-2">
                {category.label.toLowerCase()}
                <sup className="ml-1 text-primary tabular-nums font-normal">{category.items.length}</sup>
              </h3>
              <ul>
                {category.items.map((item) => (
                  <li
                    key={item}
                    className="font-body font-light text-sm text-zinc-600 leading-7 hover:text-primary transition-colors duration-200"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {github && (
          <motion.div {...revealOnScroll({ y: 12, duration: 0.45 })} className={BAND}>
            <GitHubCharts stats={github.stats} languages={github.languages} />
          </motion.div>
        )}
      </div>

      {github && <GitHubNote stats={github.stats} />}
    </section>
  );
}
