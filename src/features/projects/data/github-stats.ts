import { gitHubStatsSchema, type GitHubStats } from "../domain/github.domain";

// A glob, not an import, so a missing snapshot (no token, offline) is an empty match rather than a
// build or type error; the page then leaves out its GitHub numbers.
const snapshot = Object.values(
  import.meta.glob<unknown>("./github-stats.generated.json", { eager: true, import: "default" }),
)[0];

const parsed = snapshot === undefined ? undefined : gitHubStatsSchema.safeParse(snapshot);
if (parsed && !parsed.success) console.warn("Ignoring a malformed GitHub stats snapshot:", parsed.error.message);

/** The build's GitHub numbers, or null when there is no valid snapshot. */
export const githubStats: GitHubStats | null = parsed?.success ? parsed.data : null;
