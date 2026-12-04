import { mergeWithOrcid, orcidSnapshotSchema } from "../domain/orcid.domain";
import type { Paper } from "../domain/papers.domain";
import { paperDetails } from "./papers.data";

// A glob, not an import, so a missing snapshot (offline) is an empty match rather than a build or
// type error; the page then lists the local papers as they are.
const snapshot = Object.values(
  import.meta.glob<unknown>("./orcid-works.generated.json", { eager: true, import: "default" }),
)[0];

const parsed = snapshot === undefined ? undefined : orcidSnapshotSchema.safeParse(snapshot);
if (parsed && !parsed.success) console.warn("Ignoring a malformed ORCID snapshot:", parsed.error.message);

/** The papers to show: ORCID's list filled in with local details, or the local list without a snapshot. */
export const papers: readonly Paper[] = parsed?.success ? mergeWithOrcid(parsed.data.works, paperDetails) : paperDetails;
