import ResearchWork from "../components/ResearchWork";
import { usePapers } from "../data/papers";
import { groupByVenue, summarizePapers } from "../domain/papers.domain";

export default function ResearchWorkContainer() {
  const papers = usePapers();
  return <ResearchWork venueGroups={groupByVenue(papers)} summary={summarizePapers(papers)} />;
}
