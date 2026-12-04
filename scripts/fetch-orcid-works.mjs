// Runs before every build and dev server: reads the works on the owner's public ORCID record and
// writes them beside the papers data, so the Papers page lists whatever ORCID lists. ORCID's public
// API needs no token. It never fails the build: if ORCID is unreachable it keeps the last snapshot
// (or none, and the page falls back to the local paper list).
import { writeFileSync } from "node:fs";

const ORCID_ID = "0009-0006-0366-4242";
const API = `https://pub.orcid.org/v3.0/${ORCID_ID}`;
const OUT_FILE = "src/features/papers/data/orcid-works.generated.json";

function skip(reason) {
  console.warn(`[orcid] Skipped ORCID works: ${reason}. The page keeps its last snapshot, if any.`);
  process.exit(0);
}

async function get(path) {
  const response = await fetch(`${API}${path}`, {
    headers: { accept: "application/json", "user-agent": "portfolio-build" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`ORCID answered ${response.status} ${response.statusText} for ${path}`);
  return response.json();
}

const value = (field) => field?.value ?? null;

let works;
try {
  // The summary lists every work, newest first; the bulk endpoint (at most 100 per call) adds the URL.
  const summary = await get("/works");
  const putCodes = summary.group.map((group) => group["work-summary"][0]["put-code"]);
  const details = [];
  for (let i = 0; i < putCodes.length; i += 100) {
    const { bulk } = await get(`/works/${putCodes.slice(i, i + 100).join(",")}`);
    details.push(...bulk.map((entry) => entry.work).filter(Boolean));
  }

  works = details
    .toSorted((a, b) => putCodes.indexOf(a["put-code"]) - putCodes.indexOf(b["put-code"]))
    .map((work) => {
      const date = work["publication-date"];
      const ids = work["external-ids"]?.["external-id"] ?? [];
      return {
        putCode: work["put-code"],
        title: work.title.title.value,
        type: work.type,
        venue: value(work["journal-title"]),
        year: date?.year ? Number(date.year.value) : null,
        month: date?.month ? Number(date.month.value) : null,
        url: value(work.url),
        doi: ids.find((id) => id["external-id-type"] === "doi")?.["external-id-value"] ?? null,
      };
    });
} catch (error) {
  skip(error.message);
}

writeFileSync(OUT_FILE, `${JSON.stringify({ fetchedAt: new Date().toISOString(), works }, null, 2)}\n`);
console.log(`[orcid] Wrote ${OUT_FILE}: ${works.length} works.`);
