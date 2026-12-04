import TechnicalStack from "../components/TechnicalStack";
import { githubStats } from "../data/github-stats";
import { stackCategories } from "../data/projects.data";
import { topLanguages } from "../domain/github.domain";

export default function TechnicalStackContainer() {
  const github = githubStats ? { stats: githubStats, languages: topLanguages(githubStats) } : undefined;
  return <TechnicalStack categories={stackCategories} github={github} />;
}
