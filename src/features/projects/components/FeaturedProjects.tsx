import Figure, { FigureGrid } from "@/components/molecules/Figure";
import SectionHeading from "@/components/molecules/SectionHeading";
import type { Project } from "../domain/projects.domain";

export type ProjectCardItem = {
  readonly project: Project;
  readonly caseStudyHref: string;
  /** Stars and last push across the project's public repos, when known. */
  readonly repoDetail?: string;
};

export default function FeaturedProjects({ items }: { items: readonly ProjectCardItem[] }) {
  return (
    <section className="page-container pb-6">
      <SectionHeading number="1" title="Featured Projects" />
      <FigureGrid>
        {items.map(({ project, caseStudyHref, repoDetail }, i) => (
          <Figure
            key={project.title}
            position={i}
            image={project.image}
            title={project.title}
            to={caseStudyHref}
            meta={project.role}
            detail={repoDetail}
            description={project.summary}
          />
        ))}
      </FigureGrid>
    </section>
  );
}
