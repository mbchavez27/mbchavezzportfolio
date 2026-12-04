import { z } from "zod";

/** The snapshot scripts/fetch-github-stats.mjs writes at build time. */
export const gitHubStatsSchema = z.object({
  fetchedAt: z.iso.datetime(),
  user: z.object({
    login: z.string(),
    createdAt: z.iso.datetime(),
    followers: z.number().int().nonnegative(),
    publicRepos: z.number().int().nonnegative(),
    stars: z.number().int().nonnegative(),
  }),
  contributions: z.object({
    total: z.number().int().nonnegative(),
    commits: z.number().int().nonnegative(),
    pullRequests: z.number().int().nonnegative(),
    reviews: z.number().int().nonnegative(),
    /** Contributions per week, oldest first; empty in snapshots from before it was fetched. */
    weekly: z.array(z.number().int().nonnegative()).default([]),
  }),
  /** Bytes of code per language, summed across the user's own public repos. */
  languages: z.record(z.string(), z.number().nonnegative()),
  /** Public repos the projects link to, by "owner/name". */
  repos: z.record(z.string(), z.object({ stars: z.number().int().nonnegative(), pushedAt: z.iso.datetime() })),
});

export type GitHubStats = z.infer<typeof gitHubStatsSchema>;

export type LanguageShare = { readonly name: string; readonly share: number };

export type RepoActivity = { readonly stars: number; readonly lastPush: Date };

/**
 * Languages GitHub counts that are not what the code is written in: markup, styling, build files,
 * and notebooks, whose saved outputs dwarf the code in them.
 */
const NOT_PROGRAMMING = new Set(["Jupyter Notebook", "HTML", "CSS", "SCSS", "Roff", "Dockerfile", "Makefile", "CMake", "Mermaid", "TeX"]);

/**
 * The languages most of the code is written in, each with its share of all programming code as a
 * whole percent, then "Other" for the rest, so the shares add up to 100.
 */
export function topLanguages(stats: GitHubStats, count = 4): readonly LanguageShare[] {
  const code = Object.entries(stats.languages)
    .filter(([name]) => !NOT_PROGRAMMING.has(name))
    .toSorted(([, a], [, b]) => b - a);
  const total = code.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (total === 0) return [];
  const top = code.slice(0, count).map(([name, bytes]) => ({ name, share: Math.round((bytes / total) * 100) }));
  const other = 100 - top.reduce((sum, language) => sum + language.share, 0);
  return other > 0 ? [...top, { name: "Other", share: other }] : top;
}

/** Stars summed across a project's public repos, and the latest push to any of them; null when none are known. */
export function repoActivity(stats: GitHubStats, repos: readonly string[]): RepoActivity | null {
  const known = repos.flatMap((repo) => stats.repos[repo] ?? []);
  if (known.length === 0) return null;
  return {
    stars: known.reduce((sum, repo) => sum + repo.stars, 0),
    lastPush: new Date(Math.max(...known.map((repo) => Date.parse(repo.pushedAt)))),
  };
}
