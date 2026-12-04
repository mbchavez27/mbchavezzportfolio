import PageHero from "@/components/molecules/PageHero";
import PageShell from "@/components/templates/PageShell";
import {
  FeaturedProjectsContainer,
  ProjectsAtAGlanceContainer,
  TechnicalStackContainer,
} from "@/features/projects";

export default function ProjectsPage() {
  return (
    <PageShell>
      <PageHero title="Engineering" />
      <ProjectsAtAGlanceContainer />
      <FeaturedProjectsContainer />
      <TechnicalStackContainer />
    </PageShell>
  );
}
