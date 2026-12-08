import type { Position, Schooling } from "../domain/experience.domain";
import { yearMonth } from "../domain/tenure.domain";

export const positions: readonly Position[] = [
  {
    role: "DevOps Engineer Intern",
    organization: "ING Hubs Philippines",
    employmentType: "Internship",
    tenure: { start: yearMonth(2026, 10) },
    location: "Makati, NCR, Philippines · Hybrid",
    highlights: [],
    skills: [],
  },
  {
    role: "Undergraduate Student Researcher",
    organization: "Center for ICT for Development",
    employmentType: "Apprenticeship",
    tenure: { start: yearMonth(2026, 2) },
    location: "Manila, NCR, Philippines · Hybrid",
    highlights: [
      "Developed and evaluated NLP models for sentiment analysis, emotion detection, and multilingual/code-switched text, applying transformer architectures and LLMs to 56,000+ reviews and 62,000+ sentences across English, Korean, and Taglish–English data.",
      "Co-authored 4 accepted conference papers, presenting 3 orally, and contributing to research design, methodology, model evaluation, statistical analysis, and manuscript preparation.",
    ],
    skills: [
      "Large Language Models (LLMs)",
      "Transformer-based Models",
      "Natural Language Processing (NLP)",
      "Machine Translation",
      "Text Mining",
    ],
  },
  {
    role: "Technical Operator",
    organization: "DLSU Green Media Group",
    employmentType: "Full-time",
    tenure: { start: yearMonth(2025, 8), end: yearMonth(2026, 8) },
    location: "Manila, NCR, Philippines · On-site",
    highlights: [
      "Gained hands-on experience in technical operations, including sound design, lighting design, and live camera switching for university-wide events, learning how to mix audio for bands and manage visuals.",
      "Assisted in setting up and managing equipment to ensure clear sound, proper lighting, and smooth multi-camera event coverage.",
    ],
    skills: [
      "Logistics Management",
      "Audio Visual (AV) Systems",
      "Live Events",
    ],
  },
  {
    role: "Lead Software Engineer, Frontend",
    organization: "La Salle Computer Society",
    employmentType: "Full-time",
    tenure: { start: yearMonth(2024, 9), end: yearMonth(2026, 8) },
    location: "Philippines · Hybrid",
    highlights: [
      "Led frontend engineering across 3+ teams, managing 8 engineers, defining development standards, and creating internal tooling such as npx create-lscs-app that reduced project setup time by 50%.",
      "Architected scalable web applications using Next.js and TypeScript, driving frontend architecture decisions, code quality practices, and delivery of platforms serving 22,000+ students.",
    ],
    skills: ["Frontend Architecture", "System Design", "Agile Methodology"],
  },
];

export const schooling: readonly Schooling[] = [
  {
    school: "De La Salle University",
    program:
      "Bachelor of Science in Computer Science, Major in Software Technology",
    tenure: { start: yearMonth(2024, 9), end: yearMonth(2028, 6) },
    location: "Manila, Philippines",
  },
  {
    school: "Asia Pacific College",
    program: "Senior High School · STEM",
    tenure: { start: yearMonth(2021, 8), end: yearMonth(2023, 6) },
    location: "Philippines",
    honors: "Graduated with High Honors",
  },
];
