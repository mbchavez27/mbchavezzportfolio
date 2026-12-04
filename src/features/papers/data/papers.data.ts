import type { Paper, Venue } from "../domain/papers.domain";

const ailric2026: Venue = { name: "AILRIC 2026" };
const ieeeFmlds2026: Venue = { name: "IEEE FMLDS 2026" };
const icicic2026: Venue = { name: "ICICIC 2026" };

/**
 * What ORCID doesn't record about each paper: co-authors, a description, areas and how it was
 * presented. ORCID decides which papers are listed (see ./papers.ts); a paper here is matched to its
 * ORCID work by title. Offline, with no ORCID snapshot, this list is shown as it is.
 */
export const paperDetails: readonly Paper[] = [
  {
    title:
      "Analyzing Cross-Cultural Audience Sentimental and Evaluative Dimensions in Korean Cinema Using Multilingual Transformers",
    authors: "Chavez, M.B., Lee, H., Sadiarin Jr., E., Gonda, R., & Park, J.",
    description: "",
    areas: [],
    venue: icicic2026,
    presentation: "oral",
    links: [],
  },
  {
    title: "A Machine Proposed Human-Validated Taglish-English Parallel Corpus for E-Commerce Alignment Analysis",
    authors: "Chavez, M.B., Lee, H., Sadiarin Jr., E., & Gonda, R.",
    description:
      "Development and validation of a Taglish-English parallel corpus for improving multilingual NLP analysis in e-commerce contexts.",
    areas: ["NLP", "Machine Translation", "Dataset Creation"],
    venue: ailric2026,
    presentation: "oral",
    links: [],
  },
  {
    title: "Audience Bias and Sentiment in Korean Cinema: A Cross-Cultural Text Mining Analysis",
    authors: "Chavez, M.B., Lee, H., Sadiarin Jr., E., Gonda, R., & Park, J.",
    description:
      "Analyzing audience sentiment and cultural bias patterns in Korean cinema using multilingual text mining approaches.",
    areas: ["Sentiment Analysis", "XLM-R", "Cross-Cultural NLP"],
    venue: ailric2026,
    presentation: "oral",
    links: [],
  },
  {
    title:
      "The Dynamics of Cancel Culture: A Social Network and Sentiment Trajectory Analysis of Influencer Apology Videos in South Korea",
    authors: "Chavez, M.B., Lee, H., Sadiarin Jr., E., & Gonda, R.",
    description:
      "Examining the lifecycle and sentiment trajectories of cancel culture events on social media, with a focus on influencer apology responses in the South Korean digital landscape.",
    areas: ["Social Computing", "NLP", "Data Mining"],
    venue: ieeeFmlds2026,
    presentation: "full-paper",
    links: [],
  },
];

export const textSamplesAnalyzed = "10k+";

export const researchAreas: readonly string[] = [
  "Computational Social Science",
  "Large Language Models (LLMs)",
  "Machine Translation",
  "Text Mining",
];
