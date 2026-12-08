import { BriefcaseBusiness, FileText, Mail } from "lucide-react";
import { Github, Linkedin } from "@/components/atoms/brand-icons";
import aiResearcherImg from "@/assets/home/ai-researcher.webp";
import softwareEngineerImg from "@/assets/home/software-engineer.webp";
import technicalOperatorImg from "@/assets/home/technical-operator.webp";
import { profileLinks } from "@/config/links";
import type { CallToAction, ContactLink, Correspondent, CvVariant, Hat, Highlight } from "../domain/home.domain";

export const heroCallToAction: CallToAction = {
  label: "View my experience",
  to: "/experience",
  Icon: BriefcaseBusiness,
};

export const hats: readonly Hat[] = [
  {
    role: "AI Researcher",
    description: "Computational social science, code-switched and low-resource NLP, and machine translation.",
    image: aiResearcherImg,
    to: "/papers",
  },
  {
    role: "Software Engineer",
    description: "Scalable web systems and DevOps in TypeScript and Python, from ING Hubs to LSCS.",
    image: softwareEngineerImg,
    to: "/projects",
  },
  {
    role: "Technical Operator",
    description: "Live sound and audio-visual playback for university-wide events.",
    image: technicalOperatorImg,
    to: "/productions",
  },
];

export const selectedWork: readonly Highlight[] = [
  { hat: "AI Researcher", title: "Taglish–English Parallel Corpus", fact: "Oral · AILRIC 2026", to: "/papers" },
  { hat: "Software Engineer", title: "LEAP 2025 Registration Platform", fact: "22,000+ students", to: "/projects" },
  { hat: "Technical Operator", title: "Animo Christmas Live Broadcast", fact: "2,000+ viewers", to: "/productions" },
];

const github: ContactLink = { label: "GitHub", value: "github.com/mbchavez27", href: profileLinks.github, Icon: Github };
const linkedin: ContactLink = {
  label: "LinkedIn",
  value: "linkedin.com/in/mbchavez",
  href: profileLinks.linkedin,
  Icon: Linkedin,
};
const researchCv: ContactLink = {
  label: "Research CV",
  value: "animo.li/mbchavez-cv-researcher",
  href: profileLinks.researchCv,
  Icon: FileText,
};
const engineeringCv: ContactLink = {
  label: "SWE CV",
  value: "animo.li/mbchavez-cv-swe",
  href: profileLinks.engineeringCv,
  Icon: FileText,
};
const email: ContactLink = {
  label: "Email",
  value: profileLinks.email,
  href: `mailto:${profileLinks.email}`,
  Icon: Mail,
};

export const socialLinks: readonly ContactLink[] = [github, linkedin];

export const heroCvLinks: readonly CvVariant[] = [
  { name: "research", label: "Research CV", href: profileLinks.researchCv },
  { name: "engineering", label: "Engineering CV", href: profileLinks.engineeringCv },
];
export const contactLinks: readonly ContactLink[] = [email, linkedin, github, researchCv, engineeringCv];

export const correspondent: Correspondent = {
  name: "Max Benedict Chavez",
  affiliation: "De La Salle University",
  location: "Manila, Philippines",
};
