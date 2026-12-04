import ResearchWork from "../components/ResearchWork";
import { usePapers } from "../data/papers";
import { groupByVenue } from "../domain/papers.domain";

export default function ResearchWorkContainer() {
  return <ResearchWork venueGroups={groupByVenue(usePapers())} />;
}
