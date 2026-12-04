import { caseStudyPath } from "@/features/case-study";
import FeaturedProjects from "../components/FeaturedProjects";
import { githubStats } from "../data/github-stats";
import projectRepos from "../data/project-repos.json";
import { projects } from "../data/projects.data";
import { repoActivity } from "../domain/github.domain";

const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** "14 stars · last push Nov 2026", from the project's public repos; undefined when none are known. */
function repoDetail(title: string): string | undefined {
  const repos: readonly string[] = (projectRepos as Record<string, readonly string[] | undefined>)[title] ?? [];
  const activity = githubStats && repoActivity(githubStats, repos);
  if (!activity) return undefined;
  return `${activity.stars.toLocaleString("en-US")} ${activity.stars === 1 ? "star" : "stars"} · last push ${month.format(activity.lastPush)}`;
}

export default function FeaturedProjectsContainer() {
  const items = projects.map((project) => ({
    project,
    caseStudyHref: caseStudyPath(project.title),
    repoDetail: repoDetail(project.title),
  }));
  return <FeaturedProjects items={items} />;
}
