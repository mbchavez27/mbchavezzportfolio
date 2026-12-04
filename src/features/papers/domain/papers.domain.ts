import { OWNER_AUTHOR } from "./citation";

export type Venue = {
  readonly name: string;
};

export type PaperLink = {
  readonly kind: "paper" | "conference" | "doi" | "pdf";
  readonly href: string;
};

/** A paper as its ORCID record describes it (see ./orcid.domain.ts). */
export type Paper = {
  readonly title: string;
  /** Contributors in reference form, "Chavez, M.B., Lee, H., & Park, J."; empty when ORCID lists none. */
  readonly authors: string;
  /** ORCID's short description; empty when there is none. */
  readonly description: string;
  readonly venue: Venue;
  readonly year: number | null;
  /** Month of publication, 1–12, when ORCID has it. */
  readonly month: number | null;
  /** Each contributor in reference form, "Chavez, M.B.", in ORCID's order. */
  readonly contributors: readonly string[];
  /** ORCID's work type as a label, such as "Conference paper". */
  readonly type: string;
  readonly links: readonly PaperLink[];
};

export type PapersSummary = {
  readonly papers: number;
  readonly venues: number;
  /** Distinct contributors other than the owner. */
  readonly coAuthors: number;
  /** How many papers of each type, most common first. */
  readonly types: readonly { readonly type: string; readonly count: number }[];
  /** When the newest paper came out; null when no paper has a year. */
  readonly latest: { readonly year: number; readonly month: number | null } | null;
  readonly firstYear: number | null;
};

export type VenueGroup = {
  readonly venue: Venue;
  readonly papers: readonly Paper[];
};

export function summarizePapers(papers: readonly Paper[]): PapersSummary {
  const types = new Map<string, number>();
  for (const paper of papers) types.set(paper.type, (types.get(paper.type) ?? 0) + 1);

  const dated = papers.flatMap((paper) => (paper.year === null ? [] : [{ year: paper.year, month: paper.month }]));
  const latest = dated.reduce<PapersSummary["latest"]>(
    (newest, date) => (!newest || date.year * 12 + (date.month ?? 0) > newest.year * 12 + (newest.month ?? 0) ? date : newest),
    null,
  );

  return {
    papers: papers.length,
    venues: new Set(papers.map((paper) => paper.venue.name)).size,
    coAuthors: new Set(papers.flatMap((paper) => paper.contributors).filter((name) => name !== OWNER_AUTHOR)).size,
    types: [...types].map(([type, count]) => ({ type, count })).toSorted((a, b) => b.count - a.count),
    latest,
    firstYear: dated.length > 0 ? Math.min(...dated.map((date) => date.year)) : null,
  };
}

/** Groups papers under their venue, keeping venues in the order they first appear. */
export function groupByVenue(papers: readonly Paper[]): readonly VenueGroup[] {
  const groups = new Map<string, VenueGroup>();
  for (const paper of papers) {
    const existing = groups.get(paper.venue.name);
    groups.set(paper.venue.name, {
      venue: existing?.venue ?? paper.venue,
      papers: [...(existing?.papers ?? []), paper],
    });
  }
  return [...groups.values()];
}
