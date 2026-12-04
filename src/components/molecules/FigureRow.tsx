export type Figure = {
  readonly value: number | string;
  readonly label: string;
  /** A quiet line under the label, such as "35 reviews". */
  readonly sub?: string;
};

// One column per figure on wide screens.
const LG_COLUMNS: Record<number, string> = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" };

/** Headline numbers in a row of ruled columns: a big maroon number, a small-caps label, a gray sub line. */
export default function FigureRow({ figures }: { figures: readonly Figure[] }) {
  return (
    <dl className={`grid grid-cols-2 ${LG_COLUMNS[figures.length] ?? "lg:grid-cols-4"} gap-x-8 gap-y-6`}>
      {figures.map((figure) => (
        <div key={figure.label} className="border-l border-primary/20 pl-4 flex flex-col">
          <dt className="order-2 font-body text-sm text-zinc-600 [font-variant:small-caps] tracking-wide">{figure.label}</dt>
          <dd className="order-1 font-display font-semibold text-2xl md:text-3xl text-primary tabular-nums leading-none mb-1.5">
            {typeof figure.value === "number" ? figure.value.toLocaleString("en-US") : figure.value}
          </dd>
          {figure.sub && <dd className="order-3 font-body font-light text-xs text-zinc-400 tracking-wide tabular-nums">{figure.sub}</dd>}
        </div>
      ))}
    </dl>
  );
}
