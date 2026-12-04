import { z } from "zod";
import { OWNER_AUTHOR } from "./citation";
import type { Paper, PaperLink } from "./papers.domain";

/** The snapshot scripts/fetch-orcid-works.mjs writes at build time. */
export const orcidSnapshotSchema = z.object({
  fetchedAt: z.iso.datetime(),
  works: z.array(
    z.object({
      putCode: z.number().int(),
      title: z.string().min(1),
      type: z.string(),
      venue: z.string().nullable(),
      year: z.number().int().nullable(),
      month: z.number().int().nullable(),
      url: z.url().nullable(),
      doi: z.string().nullable(),
    }),
  ),
});

export type OrcidWork = z.infer<typeof orcidSnapshotSchema>["works"][number];

/**
 * A venue's short name: the acronym in its trailing parentheses, with a space before a glued-on
 * year ("… Control (ICICIC2026)" → "ICICIC 2026"); otherwise the name as given.
 */
export function shortVenue(venue: string): string {
  const acronym = venue.match(/\(([^()]+)\)\s*$/)?.[1]?.trim();
  return acronym ? acronym.replace(/([A-Za-z])(\d{4})$/, "$1 $2") : venue;
}

/** A title reduced to lowercase words, so small differences in case or punctuation still match. */
function titleKey(title: string): string {
  return title.toLowerCase().replaceAll(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** The work's ORCID links that the local details don't already give, by kind. */
function orcidLinks(work: OrcidWork, local: readonly PaperLink[]): readonly PaperLink[] {
  const found: PaperLink[] = [];
  if (work.url) found.push({ kind: "conference", href: work.url });
  if (work.doi) found.push({ kind: "doi", href: `https://doi.org/${work.doi}` });
  return found.filter((link) => !local.some((existing) => existing.kind === link.kind));
}

/**
 * The papers ORCID lists, in ORCID's order (newest first), each filled in from the local paper
 * with the same title: authors, description, areas, presentation and a short venue name.
 */
export function mergeWithOrcid(works: readonly OrcidWork[], details: readonly Paper[]): readonly Paper[] {
  const byTitle = new Map(details.map((paper) => [titleKey(paper.title), paper]));
  return works.map((work) => {
    const local = byTitle.get(titleKey(work.title));
    const venueName = local?.venue.name ?? (work.venue ? shortVenue(work.venue) : `${work.year ?? "n.d."}`);
    const links = local?.links ?? [];
    return {
      title: work.title,
      authors: local?.authors ?? OWNER_AUTHOR,
      description: local?.description ?? "",
      areas: local?.areas ?? [],
      venue: local?.venue ?? { name: venueName },
      presentation: local?.presentation,
      links: [...links, ...orcidLinks(work, links)],
    };
  });
}
