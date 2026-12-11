export type SectorId =
  | "software"
  | "cybersecurity"
  | "data-ai"
  | "qa-testing"
  | "devops-cloud";

export type ExperienceLevel = "entry" | "mid" | "senior" | "unspecified";

export interface Job {
  id: string;
  title: string;
  category: string;
  sector: SectorId;
  experience: ExperienceLevel;
  company: string;
  source: string;
  tags: string[];
  applyUrl: string;
}
