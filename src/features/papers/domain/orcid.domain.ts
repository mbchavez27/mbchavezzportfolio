import { z } from "zod";
import type { Paper, PaperLink } from "./papers.domain";

export const ORCID_ID = "0009-0006-0366-4242";
const ORCID_API = `https://pub.orcid.org/v3.0/${ORCID_ID}`;

const text = z.object({ value: z.string() }).nullish();

/** The parts of an ORCID work record the page uses; everything else ORCID sends is ignored. */
const orcidWorkSchema = z.object({
  "put-code": z.number().int(),
  title: z.object({ title: z.object({ value: z.string().min(1) }) }),
  type: z.string(),
  "journal-title": text,
  "short-description": z.string().nullish(),
  url: text,
  "publication-date": z.object({ year: text, month: text }).nullish(),
  contributors: z
    .object({ contributor: z.array(z.object({ "credit-name": text })) })
    .nullish(),
  "external-ids": z
    .object({
      "external-id": z
        .array(z.object({ "external-id-type": z.string(), "external-id-value": z.string(), "external-id-url": text }))
        .nullish(),
    })
    .nullish(),
});

/** The snapshot scripts/fetch-orcid-works.mjs writes at build time. */
export const orcidSnapshotSchema = z.object({ fetchedAt: z.iso.datetime(), works: z.array(orcidWorkSchema) });

type OrcidWork = z.infer<typeof orcidWorkSchema>;

/**
 * A venue's short name: the acronym in its trailing parentheses, with a space before a glued-on
 * year ("… Control (ICICIC2026)" → "ICICIC 2026"); otherwise the name as given.
 */
export function shortVenue(venue: string): string {
  const acronym = venue.match(/\(([^()]+)\)\s*$/)?.[1]?.trim();
  return acronym ? acronym.replace(/([A-Za-z])(\d{4})$/, "$1 $2") : venue;
}

/** "Max Benedict Chavez" → "Chavez, M.B."; a name already written "Last, F." is kept. */
export function citationName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.includes(",")) return trimmed;
  const parts = trimmed.split(/\s+/);
  const last = parts.pop();
  if (!last || parts.length === 0) return trimmed;
  return `${last}, ${parts.map((part) => `${part[0]?.toUpperCase()}.`).join("")}`;
}

/** Authors joined the reference way: "A", "A & B", "A, B, & C". */
export function joinAuthors(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, & ${names.at(-1)}`;
}

/** ORCID's work type as a label: "conference-paper" → "Conference paper". */
function typeLabel(type: string): string {
  const words = type.replaceAll(/[-_]/g, " ").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function links(work: OrcidWork): readonly PaperLink[] {
  const found: PaperLink[] = [];
  if (work.url?.value) found.push({ kind: "conference", href: work.url.value });
  const doi = work["external-ids"]?.["external-id"]?.find((id) => id["external-id-type"] === "doi");
  if (doi) found.push({ kind: "doi", href: doi["external-id-url"]?.value ?? `https://doi.org/${doi["external-id-value"]}` });
  return found;
}

/** One ORCID work as a paper; every field comes from the ORCID record. */
export function toPaper(work: OrcidWork): Paper {
  const date = work["publication-date"];
  const year = date?.year?.value;
  const month = date?.month?.value;
  const names = (work.contributors?.contributor ?? []).flatMap((contributor) => {
    const name = contributor["credit-name"]?.value;
    return name ? [citationName(name)] : [];
  });
  const contributors = [...new Set(names)];
  return {
    title: work.title.title.value,
    authors: joinAuthors(contributors),
    contributors,
    month: month ? Number(month) : null,
    description: work["short-description"]?.trim() ?? "",
    venue: { name: work["journal-title"]?.value ? shortVenue(work["journal-title"].value) : "Unpublished" },
    year: year ? Number(year) : null,
    type: typeLabel(work.type),
    links: links(work),
  };
}

/** The works in an ORCID snapshot as papers, in ORCID's order (newest first); null when it is malformed. */
export function papersFromSnapshot(snapshot: unknown): readonly Paper[] | null {
  const parsed = orcidSnapshotSchema.safeParse(snapshot);
  if (!parsed.success) {
    console.warn("Ignoring a malformed ORCID snapshot:", parsed.error.message);
    return null;
  }
  return parsed.data.works.map(toPaper);
}

/** Reads the works on the ORCID record right now, the same way the build script does. */
export async function fetchOrcidPapers(signal?: AbortSignal): Promise<readonly Paper[] | null> {
  const get = async (path: string): Promise<unknown> => {
    const response = await fetch(`${ORCID_API}${path}`, { headers: { accept: "application/json" }, signal });
    if (!response.ok) throw new Error(`ORCID answered ${response.status}`);
    return response.json();
  };
  const summary = z
    .object({ group: z.array(z.object({ "work-summary": z.array(z.object({ "put-code": z.number() })).min(1) })) })
    .parse(await get("/works"));
  const putCodes = summary.group.flatMap((group) => group["work-summary"][0]?.["put-code"] ?? []);
  if (putCodes.length === 0) return [];
  const { bulk } = z
    .object({ bulk: z.array(z.object({ work: z.unknown().optional() })) })
    .parse(await get(`/works/${putCodes.slice(0, 100).join(",")}`));
  // The bulk answer's order isn't promised, so put the works back in the summary's order.
  const order = (work: unknown) => putCodes.indexOf(z.object({ "put-code": z.number() }).safeParse(work).data?.["put-code"] ?? -1);
  const works = bulk.flatMap((entry) => (entry.work === undefined ? [] : [entry.work])).toSorted((a, b) => order(a) - order(b));
  return papersFromSnapshot({ fetchedAt: new Date().toISOString(), works });
}
