import AtAGlance, { Count } from "@/components/organisms/AtAGlance";
import { usePapers } from "../data/papers";
import { researchAreas, textSamplesAnalyzed } from "../data/papers.data";
import { summarizePapers } from "../domain/papers.domain";

export default function ResearchAtAGlanceContainer() {
  const { papers, venues } = summarizePapers(usePapers());

  return (
    <AtAGlance title="Research at a glance" keywords={researchAreas}>
      <Count value={papers} one="paper" many="papers" /> across <Count value={venues} one="venue" many="venues" />, and{" "}
      <Count value={textSamplesAnalyzed} one="text sample" many="text samples" /> analysed.
    </AtAGlance>
  );
}
