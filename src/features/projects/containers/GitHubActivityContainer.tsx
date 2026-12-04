import GitHubActivity from "../components/GitHubActivity";
import { githubStats } from "../data/github-stats";
import { topLanguages } from "../domain/github.domain";

/** The GitHub figures, or nothing when the build has no stats snapshot. */
export default function GitHubActivityContainer() {
  if (!githubStats) return null;
  return <GitHubActivity stats={githubStats} languages={topLanguages(githubStats)} />;
}
