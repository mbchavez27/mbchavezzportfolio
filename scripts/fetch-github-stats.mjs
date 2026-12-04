// Runs before every build and dev server: asks GitHub for the numbers the Engineering page quotes
// and writes them beside the project data, so they are baked into the prerendered HTML and the
// visitor's browser never calls GitHub. It never fails the build: without a token, or if GitHub is
// unreachable, it leaves the last snapshot (or none) in place and the page drops its GitHub clauses.
import { readFileSync, writeFileSync } from "node:fs";

const LOGIN = "mbchavez27";
const DATA_DIR = "src/features/projects/data";
const REPOS_FILE = `${DATA_DIR}/project-repos.json`;
const OUT_FILE = `${DATA_DIR}/github-stats.generated.json`;

const token = process.env.GH_STATS_TOKEN || process.env.GITHUB_TOKEN;

function skip(reason) {
  console.warn(`[stats] Skipped GitHub stats: ${reason}. The page keeps its last snapshot, if any.`);
  process.exit(0);
}

if (!token) skip("set GH_STATS_TOKEN or GITHUB_TOKEN to fetch them");

/** Every "owner/name" the project data links to, each once. */
const projectRepos = [...new Set(Object.values(JSON.parse(readFileSync(REPOS_FILE, "utf8"))).flat())];

const repoFields = projectRepos
  .map((fullName, i) => {
    const [owner, name] = fullName.split("/");
    return `r${i}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { isPrivate stargazerCount pushedAt }`;
  })
  .join("\n");

const query = `{
  user(login: ${JSON.stringify(LOGIN)}) {
    createdAt
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, first: 100) {
      totalCount
      nodes { stargazerCount languages(first: 10) { edges { size node { name } } } }
    }
    contributionsCollection {
      contributionCalendar { totalContributions weeks { contributionDays { contributionCount } } }
      totalCommitContributions
      totalPullRequestContributions
      totalPullRequestReviewContributions
    }
  }
  ${repoFields}
}`;

let body;
try {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${token}`, "content-type": "application/json", "user-agent": "portfolio-build" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) skip(`GitHub answered ${response.status} ${response.statusText}`);
  body = await response.json();
} catch (error) {
  skip(`could not reach GitHub (${error.message})`);
}

// A repo that is private, renamed or gone comes back null with an error; drop it and keep the rest.
const user = body.data?.user;
if (!user) skip(`GitHub returned no user data (${body.errors?.map((e) => e.message).join("; ") ?? "no reason given"})`);

const languages = {};
for (const repo of user.repositories.nodes) {
  for (const { size, node } of repo.languages.edges) languages[node.name] = (languages[node.name] ?? 0) + size;
}

const repos = {};
projectRepos.forEach((fullName, i) => {
  const repo = body.data[`r${i}`];
  if (repo && !repo.isPrivate) repos[fullName] = { stars: repo.stargazerCount, pushedAt: repo.pushedAt };
  else console.warn(`[stats] Left out ${fullName}: not found or private.`);
});

const contributions = user.contributionsCollection;
const stats = {
  fetchedAt: new Date().toISOString(),
  user: {
    login: LOGIN,
    createdAt: user.createdAt,
    followers: user.followers.totalCount,
    publicRepos: user.repositories.totalCount,
    stars: user.repositories.nodes.reduce((sum, repo) => sum + repo.stargazerCount, 0),
  },
  contributions: {
    total: contributions.contributionCalendar.totalContributions,
    commits: contributions.totalCommitContributions,
    pullRequests: contributions.totalPullRequestContributions,
    reviews: contributions.totalPullRequestReviewContributions,
    /** Contributions per week, oldest first, over the last year. */
    weekly: contributions.contributionCalendar.weeks.map((week) =>
      week.contributionDays.reduce((sum, day) => sum + day.contributionCount, 0),
    ),
  },
  languages,
  repos,
};

writeFileSync(OUT_FILE, `${JSON.stringify(stats, null, 2)}\n`);
console.log(
  `[stats] Wrote ${OUT_FILE}: ${stats.contributions.total} contributions, ${stats.user.publicRepos} public repos, ${Object.keys(repos).length}/${projectRepos.length} project repos.`,
);
