import EntryRow, { EntryList } from "@/components/molecules/EntryRow";
import FigureRow, { type Figure } from "@/components/molecules/FigureRow";
import SectionHeading from "@/components/molecules/SectionHeading";
import { splitAuthors } from "../domain/citation";
import { ORCID_ID } from "../domain/orcid.domain";
import type { Paper, PapersSummary, VenueGroup } from "../domain/papers.domain";
import PaperLinks from "./PaperLinks";

/** One paper as a reference: Authors (Year). Title. In Venue. */
function Citation({ paper }: { paper: Paper }) {
  const { before, owner, after } = splitAuthors(paper.authors);
  return (
    <p className="font-body text-sm text-zinc-700 leading-relaxed">
      {paper.authors && (
        <>
          {before}
          {owner && <strong className="font-semibold text-zinc-900">{owner}</strong>}
          {after}{" "}
        </>
      )}
      ({paper.year ?? "n.d."}).{" "}
      <span className="font-display font-semibold text-zinc-900">{paper.title}</span>. In{" "}
      <em>{paper.venue.name}</em>.
    </p>
  );
}

const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

/** "4 conference papers", "3 conference papers +1 other". */
function typeBreakdown(types: PapersSummary["types"]): string | undefined {
  const [top, ...rest] = types;
  if (!top) return undefined;
  const name = top.type.toLowerCase();
  const others = rest.reduce((sum, type) => sum + type.count, 0);
  return `${top.count} ${top.count === 1 ? name : `${name}s`}${others > 0 ? ` +${others} other` : ""}`;
}

/** The research in headline numbers, all counted from the ORCID record. */
function paperFigures(summary: PapersSummary): readonly Figure[] {
  const { latest } = summary;
  return [
    { value: summary.papers, label: summary.papers === 1 ? "paper" : "papers", sub: typeBreakdown(summary.types) },
    { value: summary.venues, label: summary.venues === 1 ? "venue" : "venues" },
    ...(summary.coAuthors > 0 ? [{ value: summary.coAuthors, label: summary.coAuthors === 1 ? "co-author" : "co-authors" }] : []),
    ...(latest
      ? [
          {
            value: latest.month ? `${monthName.format(new Date(Date.UTC(latest.year, latest.month - 1)))} ${latest.year}` : latest.year,
            label: "latest",
            sub: summary.firstYear ? `since ${summary.firstYear}` : undefined,
          },
        ]
      : []),
  ];
}

type Props = {
  readonly venueGroups: readonly VenueGroup[];
  readonly summary: PapersSummary;
};

export default function ResearchWork({ venueGroups, summary }: Props) {
  return (
    <div className="page-container">
      <SectionHeading number="1" title="Research Work" />

      {summary.papers > 0 && (
        <>
          <div className="border-t-2 border-zinc-900 border-b border-b-zinc-300 py-6">
            <FigureRow figures={paperFigures(summary)} />
          </div>
          <p className="font-body font-light text-xs text-zinc-400 tracking-wide text-right mt-2">
            ORCID ·{" "}
            <a
              href={`https://orcid.org/${ORCID_ID}`}
              target="_blank"
              rel="noreferrer"
              className="tabular-nums hover:text-primary transition-colors duration-200"
            >
              {ORCID_ID}
            </a>
          </p>
        </>
      )}

      {venueGroups.length === 0 && (
        <p className="font-body font-light text-sm text-zinc-500 py-6">Papers will be listed here as they appear on ORCID.</p>
      )}
      {venueGroups.map(({ venue, papers }, v) => (
        <section key={venue.name}>
          <SectionHeading as="h3" number={`1.${v + 1}`} title={venue.name} className="pt-8 pb-2" />
          <EntryList>
            {papers.map((paper, i) => (
              <EntryRow
                key={paper.title}
                position={i}
                meta={<span className="uppercase">{paper.type}</span>}
              >
                <Citation paper={paper} />
                {paper.description && (
                  <p className="font-body font-light text-sm text-zinc-500 leading-relaxed mt-1.5">{paper.description}</p>
                )}
                <div className="mt-2">
                  <PaperLinks links={paper.links} />
                </div>
              </EntryRow>
            ))}
          </EntryList>
        </section>
      ))}
    </div>
  );
}
