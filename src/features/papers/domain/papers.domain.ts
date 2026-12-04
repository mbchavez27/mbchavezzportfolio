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
  /** ORCID's work type as a label, such as "Conference paper". */
  readonly type: string;
  readonly links: readonly PaperLink[];
};

export type PapersSummary = {
  readonly papers: number;
  readonly venues: number;
};

export type VenueGroup = {
  readonly venue: Venue;
  readonly papers: readonly Paper[];
};

export function summarizePapers(papers: readonly Paper[]): PapersSummary {
  return {
    papers: papers.length,
    venues: new Set(papers.map((paper) => paper.venue.name)).size,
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
