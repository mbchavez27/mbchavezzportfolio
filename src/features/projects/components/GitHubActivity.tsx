import { motion } from "motion/react";
import SectionHeading from "@/components/molecules/SectionHeading";
import { revealOnScroll } from "@/lib/motion";
import type { GitHubStats, LanguageShare } from "../domain/github.domain";

type Props = {
  readonly stats: GitHubStats;
  readonly languages: readonly LanguageShare[];
};

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const format = (value: number) => value.toLocaleString("en-US");

// The language bar steps down the one accent, then grey for "Other".
const LANGUAGE_FILLS = ["bg-primary", "bg-primary/70", "bg-primary/45", "bg-primary/25"];
const OTHER_FILL = "bg-zinc-200";
const fill = (name: string, i: number) => (name === "Other" ? OTHER_FILL : (LANGUAGE_FILLS[i] ?? OTHER_FILL));

const label = "font-body text-sm text-zinc-600 [font-variant:small-caps] tracking-wide";
const meta = "font-body font-light text-xs text-zinc-400 tracking-wide";

/** GitHub activity as a few quiet figures: a number row, a year of weekly contributions and a language bar. */
export default function GitHubActivity({ stats, languages }: Props) {
  const { user, contributions } = stats;
  const figures = [
    { value: contributions.total, label: "contributions", sub: "last 12 months" },
    { value: contributions.commits, label: "commits" },
    { value: contributions.pullRequests, label: "pull requests", sub: `${format(contributions.reviews)} reviews` },
    { value: user.publicRepos, label: "public repos", sub: `${format(user.stars)} stars` },
  ];

  return (
    <section className="page-container pb-6">
      <SectionHeading number="2" title="GitHub Activity" />

      <motion.div {...revealOnScroll({ y: 12, duration: 0.45 })} className="border-t-2 border-zinc-900 border-b border-b-zinc-300 py-6">
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
          {figures.map((figure) => (
            <div key={figure.label} className="border-l border-primary/20 pl-4 flex flex-col">
              <dt className={`${label} order-2`}>{figure.label}</dt>
              <dd className="order-1 font-display font-semibold text-2xl md:text-3xl text-primary tabular-nums leading-none mb-1.5">
                {format(figure.value)}
              </dd>
              {figure.sub && <dd className={`${meta} order-3 tabular-nums`}>{figure.sub}</dd>}
            </div>
          ))}
        </dl>

        <div className="grid gap-8 md:grid-cols-2 mt-8">
          {contributions.weekly.length > 1 && <WeeklySparkline weekly={contributions.weekly} />}
          {languages.length > 0 && <LanguageBar languages={languages} />}
        </div>
      </motion.div>

      <p className={`${meta} text-right mt-2`}>
        GitHub · since {new Date(user.createdAt).getUTCFullYear()} · {format(user.followers)} followers · as of{" "}
        {day.format(new Date(stats.fetchedAt))}
      </p>
    </section>
  );
}

/** Contributions per week as a filled line, scaled to the busiest week. */
function WeeklySparkline({ weekly }: { weekly: readonly number[] }) {
  const HEIGHT = 40;
  const peak = Math.max(...weekly, 1);
  const width = weekly.length - 1;
  const points = weekly.map((count, i) => `${i},${(HEIGHT - (count / peak) * (HEIGHT - 2)).toFixed(2)}`).join(" ");
  const total = weekly.reduce((sum, count) => sum + count, 0);

  return (
    <figure>
      <figcaption className="flex items-baseline justify-between mb-2">
        <span className={label}>contributions per week</span>
        <span className={`${meta} tabular-nums`}>peak {format(peak)}</span>
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="w-full h-12 overflow-visible"
        role="img"
        aria-label={`${format(total)} contributions over ${weekly.length} weeks, peaking at ${format(peak)} in one week`}
      >
        <path d={`M0,${HEIGHT} L${points.replaceAll(" ", " L")} L${width},${HEIGHT} Z`} className="fill-primary/10" />
        <polyline points={points} fill="none" className="stroke-primary" strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </figure>
  );
}

/** Each language's share of the code, as one thin bar with a legend under it. */
function LanguageBar({ languages }: { languages: readonly LanguageShare[] }) {
  const summary = languages.map(({ name, share }) => `${name} ${share}%`).join(", ");

  return (
    <figure>
      <figcaption className={`${label} mb-2`}>languages</figcaption>
      <div className="flex h-1.5 w-full gap-px md:mt-8" role="img" aria-label={`Languages: ${summary}`}>
        {languages.map(({ name, share }, i) => (
          <span key={name} className={fill(name, i)} style={{ width: `${share}%` }} />
        ))}
      </div>
      <p className={`${meta} mt-2 tabular-nums`} aria-hidden>
        {languages.map(({ name, share }, i) => (
          <span key={name}>
            {i > 0 && " · "}
            <span className={`inline-block size-1.5 mr-1 align-middle ${fill(name, i)}`} />
            {name} <span className="text-zinc-600">{share}</span>
          </span>
        ))}
      </p>
    </figure>
  );
}
