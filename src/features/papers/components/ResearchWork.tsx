import EntryRow, { EntryList } from "@/components/molecules/EntryRow";
import SectionHeading from "@/components/molecules/SectionHeading";
import { splitAuthors } from "../domain/citation";
import type { Paper, VenueGroup } from "../domain/papers.domain";
import PaperLinks from "./PaperLinks";

/** One paper as a reference: Authors (Year). Title. In Venue. */
function Citation({ paper }: { paper: Paper }) {
  const { before, owner, after } = splitAuthors(paper.authors);
  return (
    <p className="font-body text-sm text-zinc-700 leading-relaxed">
      {paper.authors && (
        <>
          {before}
          {owner && <strong className="font-semibold text-zinc-900">{owner}</strong>}
          {after}{" "}
        </>
      )}
      ({paper.year ?? "n.d."}).{" "}
      <span className="font-display font-semibold text-zinc-900">{paper.title}</span>. In{" "}
      <em>{paper.venue.name}</em>.
    </p>
  );
}

export default function ResearchWork({ venueGroups }: { venueGroups: readonly VenueGroup[] }) {
  return (
    <div className="page-container">
      <SectionHeading number="1" title="Research Work" />

      {venueGroups.length === 0 && (
        <p className="font-body font-light text-sm text-zinc-500 py-6">Papers will be listed here as they appear on ORCID.</p>
      )}
      {venueGroups.map(({ venue, papers }, v) => (
        <section key={venue.name}>
          <SectionHeading as="h3" number={`1.${v + 1}`} title={venue.name} className="pt-8 pb-2" />
          <EntryList>
            {papers.map((paper, i) => (
              <EntryRow
                key={paper.title}
                position={i}
                meta={<span className="uppercase">{paper.type}</span>}
              >
                <Citation paper={paper} />
                {paper.description && (
                  <p className="font-body font-light text-sm text-zinc-500 leading-relaxed mt-1.5">{paper.description}</p>
                )}
                <div className="mt-2">
                  <PaperLinks links={paper.links} />
                </div>
              </EntryRow>
            ))}
          </EntryList>
        </section>
      ))}
    </div>
  );
}
