import { useEffect, useState } from "react";
import { fetchOrcidPapers, papersFromSnapshot } from "../domain/orcid.domain";
import type { Paper } from "../domain/papers.domain";

// A glob, not an import, so a missing snapshot (built offline) is an empty match rather than a build
// or type error.
const snapshot = Object.values(
  import.meta.glob<unknown>("./orcid-works.generated.json", { eager: true, import: "default" }),
)[0];

/** The papers on ORCID when the site was built; what the prerendered page shows. */
export const papers: readonly Paper[] = (snapshot === undefined ? null : papersFromSnapshot(snapshot)) ?? [];

/**
 * The papers on ORCID: the build's list first (so hydration matches the prerendered HTML), then
 * ORCID's current list once the browser has fetched it, so a paper added on ORCID shows at once.
 */
export function usePapers(): readonly Paper[] {
  const [current, setCurrent] = useState(papers);
  useEffect(() => {
    const controller = new AbortController();
    fetchOrcidPapers(controller.signal)
      .then((live) => {
        if (live) setCurrent(live);
      })
      .catch(() => {
        // Offline or ORCID is down: keep the build's list.
      });
    return () => controller.abort();
  }, []);
  return current;
}
