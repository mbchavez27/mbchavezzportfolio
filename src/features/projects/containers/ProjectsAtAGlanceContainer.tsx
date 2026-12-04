import { Fragment } from "react";
import AtAGlance, { Count, Num } from "@/components/organisms/AtAGlance";
import { githubStats } from "../data/github-stats";
import { projectDomains, projectFocus, projects } from "../data/projects.data";
import { topLanguages, type GitHubStats } from "../domain/github.domain";
import { countUniqueTags } from "../domain/projects.domain";

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function ProjectsAtAGlanceContainer() {
  return (
    <AtAGlance
      title="Projects at a glance"
      keywords={[...projectFocus, ...projectDomains]}
      note={githubStats ? `GitHub data as of ${day.format(new Date(githubStats.fetchedAt))}` : undefined}
    >
      <Count value={projects.length} one="project" many="projects" /> across{" "}
      <Count value={projectDomains.length} one="domain" many="domains" />, built with{" "}
      <Count value={countUniqueTags(projects)} one="tool or practice" many="tools and practices" />.
      {githubStats && <GitHubActivity stats={githubStats} />}
    </AtAGlance>
  );
}

/** "On GitHub since 2019: 1,979 contributions in the last year, …" */
function GitHubActivity({ stats }: { stats: GitHubStats }) {
  const { user, contributions } = stats;
  const languages = topLanguages(stats);

  return (
    <>
      {" "}On GitHub since <Num>{new Date(user.createdAt).getUTCFullYear()}</Num>:{" "}
      <Count value={contributions.total} one="contribution" many="contributions" /> in the last year, including{" "}
      <Count value={contributions.commits} one="commit" many="commits" />, <Count value={contributions.pullRequests} one="pull request" many="pull requests" /> and{" "}
      <Count value={contributions.reviews} one="code review" many="code reviews" />.{" "}
      <Count value={user.publicRepos} one="public repository" many="public repositories" />, <Count value={user.stars} one="star" many="stars" /> and{" "}
      <Count value={user.followers} one="follower" many="followers" />
      {languages.length > 0 && (
        <>
          , written mostly in{" "}
          {languages.map(({ name, share }, i) => (
            <Fragment key={name}>
              {i > 0 && (i === languages.length - 1 ? " and " : ", ")}
              {name} (<Num>{share}%</Num>)
            </Fragment>
          ))}
        </>
      )}
      .
    </>
  );
}
