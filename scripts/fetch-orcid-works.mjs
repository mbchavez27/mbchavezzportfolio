// Runs before every build and dev server: saves the works on the owner's public ORCID record, as
// ORCID returns them, beside the papers data, so the prerendered Papers page lists them. The page
// parses them (src/features/papers/domain/orcid.domain.ts) and re-checks ORCID in the browser, so a
// paper added on ORCID shows up without waiting for a rebuild. ORCID's public API needs no token.
// It never fails the build: if ORCID is unreachable it keeps the last snapshot, if any.
import { writeFileSync } from "node:fs";

const ORCID_ID = "0009-0006-0366-4242";
const API = `https://pub.orcid.org/v3.0/${ORCID_ID}`;
const OUT_FILE = "src/features/papers/data/orcid-works.generated.json";

async function get(path) {
  const response = await fetch(`${API}${path}`, {
    headers: { accept: "application/json", "user-agent": "portfolio-build" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`ORCID answered ${response.status} ${response.statusText} for ${path}`);
  return response.json();
}

try {
  // The summary lists every work, newest first; the bulk endpoint (at most 100 per call) has the full records.
  const summary = await get("/works");
  const putCodes = summary.group.map((group) => group["work-summary"][0]["put-code"]);
  const works = [];
  for (let i = 0; i < putCodes.length; i += 100) {
    const { bulk } = await get(`/works/${putCodes.slice(i, i + 100).join(",")}`);
    works.push(...bulk.map((entry) => entry.work).filter(Boolean));
  }
  works.sort((a, b) => putCodes.indexOf(a["put-code"]) - putCodes.indexOf(b["put-code"]));

  writeFileSync(OUT_FILE, `${JSON.stringify({ fetchedAt: new Date().toISOString(), works }, null, 2)}\n`);
  console.log(`[orcid] Wrote ${OUT_FILE}: ${works.length} works.`);
} catch (error) {
  console.warn(`[orcid] Skipped ORCID works: ${error.message}. The page keeps its last snapshot, if any.`);
}
