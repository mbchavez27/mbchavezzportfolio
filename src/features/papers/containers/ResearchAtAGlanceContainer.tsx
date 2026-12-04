import AtAGlance, { Count, Num } from "@/components/organisms/AtAGlance";
import { usePapers } from "../data/papers";
import { researchAreas } from "../data/papers.data";
import { ORCID_ID } from "../domain/orcid.domain";
import { summarizePapers, type PapersSummary } from "../domain/papers.domain";

const monthName = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

/** "Nov 2026", or the year alone when ORCID has no month. */
function latestDate({ year, month }: NonNullable<PapersSummary["latest"]>): string {
  return month ? `${monthName.format(new Date(Date.UTC(year, month - 1)))} ${year}` : `${year}`;
}

/** The type's label as a noun, when every paper shares one: "conference paper"; otherwise "paper". */
function paperNoun(types: PapersSummary["types"]): string {
  return types.length === 1 && types[0] ? types[0].type.toLowerCase() : "paper";
}

/** The abstract, with every number counted from the ORCID record. */
export default function ResearchAtAGlanceContainer() {
  const summary = summarizePapers(usePapers());
  const { latest, firstYear } = summary;
  const noun = paperNoun(summary.types);

  return (
    <AtAGlance
      title="Research at a glance"
      keywords={researchAreas}
      note={
        <>
          ORCID ·{" "}
          <a
            href={`https://orcid.org/${ORCID_ID}`}
            target="_blank"
            rel="noreferrer"
            className="tabular-nums hover:text-primary transition-colors duration-200"
          >
            {ORCID_ID}
          </a>
        </>
      }
    >
      {summary.papers === 0 ? (
        "Papers will appear here as they are added to ORCID."
      ) : (
        <>
          <Count value={summary.papers} one={noun} many={`${noun}s`} /> across{" "}
          <Count value={summary.venues} one="venue" many="venues" />
          {summary.coAuthors > 0 && (
            <>
              , with <Count value={summary.coAuthors} one="co-author" many="co-authors" />
            </>
          )}
          {latest && (
            <>
              {firstYear !== null && firstYear !== latest.year ? (
                <>
                  , since <Num>{firstYear}</Num>
                </>
              ) : (
                <>
                  , in <Num>{latest.year}</Num>
                </>
              )}
              ; the latest in <Num>{latestDate(latest)}</Num>
            </>
          )}
          .
        </>
      )}
    </AtAGlance>
  );
}
