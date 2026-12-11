import { ExperienceLevel, SectorId } from "./data";

export interface SectorDefinition {
  id: SectorId;
  label: string;
  keywords: string[];
}

export const SECTORS: SectorDefinition[] = [
  {
    id: "software",
    label: "Software & Full Stack",
    keywords: [
      // English Roles & Stack
      "software engineer", "software developer", "web developer", "frontend developer",
      "front-end developer", "frontend", "backend developer", "back-end developer", "backend",
      "full stack", "full-stack", "fullstack", "mobile developer", "ios developer", "android developer",
      "javascript", "typescript", "react", "reactjs", "react.js", "next.js", "nextjs",
      "vue", "angular", "node.js", "nodejs", "express.js", "expressjs", "nest.js", "nestjs",
      "python", "django", "fastapi", "java", "spring boot", "c#", ".net", "php", "laravel", "golang", "rust",
      "postgresql", "postgres", "mongodb", "supabase", "rest api", "graphql", "html5", "css3", "tailwind",
      // Arabic
      "مطور", "مبرمج", "مهندس برمجيات", "مهندس حاسوب", "مطور ويب", "مطور واجهات",
      "مبرمج مساعد", "جافاسكربت", "تايب سكربت", "رياكت", "نود", "برمجة"
    ]
  },
  {
    id: "cybersecurity",
    label: "Cybersecurity",
    keywords: [
      "cybersecurity", "cyber security", "infosec", "information security",
      "security engineer", "security analyst", "soc analyst", "soc",
      "penetration tester", "penetration testing", "pentest", "ethical hacker",
      "appsec", "application security", "devsecops", "cloud security",
      "siem", "threat intelligence", "incident response", "vulnerability",
      "grc", "iso 27001", "iam", "zero trust",
      // Arabic
      "أمن سيبراني", "الأمن السيبراني", "أمن المعلومات", "اختبار الاختراق"
    ]
  },
  {
    id: "data-ai",
    label: "Data & AI",
    keywords: [
      "data analyst", "data analysis", "data scientist", "data science", "data engineer",
      "machine learning", "ml engineer", "deep learning", "ai engineer", "artificial intelligence",
      "llm", "generative ai", "genai", "nlp", "computer vision",
      "analytics", "business intelligence", "bi analyst", "power bi", "tableau",
      "etl", "dbt", "snowflake", "bigquery", "spark", "pandas", "pytorch", "tensorflow",
      // Arabic
      "تحليل البيانات", "محلل بيانات", "علم البيانات", "ذكاء اصطناعي", "الذكاء الاصطناعي", "تعلم الآلة"
    ]
  },
  {
    id: "qa-testing",
    label: "QA & Testing",
    keywords: [
      "qa engineer", "quality assurance", "automation engineer", "test engineer",
      "software tester", "qa analyst", "sdet", "manual testing", "automation testing",
      "cypress", "playwright", "appium", "selenium", "postman", "jmeter", "api testing",
      // Arabic
      "فحص برمجيات", "توكيد جودة", "ضبط الجودة", "أخصائي جودة", "مهندس أتمتة",
      "فاحص جودة", "اختبار برمجيات", "فحص الجودة"
    ]
  },
  {
    id: "devops-cloud",
    label: "DevOps & Cloud",
    keywords: [
      "devops", "sre", "site reliability", "cloud engineer", "platform engineer",
      "infrastructure engineer", "kubernetes", "k8s", "docker", "terraform", "ansible",
      "aws", "azure", "gcp", "google cloud", "ci/cd", "github actions", "jenkins",
      "linux", "sysadmin", "system administrator", "network engineer",
      // Arabic
      "مهندس سحابة", "إدارة أنظمة", "مهندس شبكات"
    ]
  }
];

export const EXPERIENCE_OPTIONS: { value: ExperienceLevel | "all"; label: string }[] = [
  { value: "all", label: "All Experience" },
  { value: "entry", label: "Entry / 0–1 yrs" },
  { value: "mid", label: "Mid Level" },
  { value: "senior", label: "Senior / Lead" },
  { value: "unspecified", label: "Unspecified" }
];

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  entry: "Entry / 0–1 yrs",
  mid: "Mid Level",
  senior: "Senior / Lead",
  unspecified: "Unspecified"
};

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // strip Arabic diacritics
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
}

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildKeywordRegex(keywords: string[]) {
  const normalized = keywords.map((k) => escapeRegex(normalizeText(k)));
  return new RegExp(
    "(?<![\\p{L}\\p{N}])(" + normalized.join("|") + ")(?![\\p{L}\\p{N}])",
    "giu"
  );
}

const COMPILED_SECTORS = SECTORS.map((sector) => ({
  ...sector,
  regex: buildKeywordRegex(sector.keywords)
}));

function countUniqueMatches(text: string, regex: RegExp): number {
  if (!text) return 0;
  const matches = normalizeText(text).match(regex) || [];
  return new Set(matches.map((m) => m.toLowerCase())).size;
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function classifySector(
  title: string,
  tags: string[],
  description = ""
): { sector: SectorId; category: string } | null {
  const tagsText = tags.join(" ");
  const cleanDesc = description ? stripHtml(description).slice(0, 1500) : "";

  let bestSector: SectorDefinition | null = null;
  let bestScore = 0;

  for (const sector of COMPILED_SECTORS) {
    const titleHits = countUniqueMatches(title, sector.regex);
    const tagHits = countUniqueMatches(tagsText, sector.regex);
    const descHits = countUniqueMatches(cleanDesc, sector.regex);

    const score = titleHits * 3 + tagHits * 2 + descHits;
    if (score > bestScore) {
      bestScore = score;
      bestSector = sector;
    }
  }

  if (!bestSector || bestScore === 0) return null;
  return { sector: bestSector.id, category: bestSector.label };
}

const ENTRY_REGEX =
  /(?<![\p{L}\p{N}])(0[\s\-–to]*1\s*(?:\+)?\s*years?|0\+?\s*years?|no experience|entry[\s-]level|junior|jr\.?|intern|internship|trainee|graduate|fresh grad|new grad|associate|بدون خبره|حديث التخرج|حديثي التخرج|مبتدئ|مبتدا|متدرب|تدريب)(?![\p{L}\p{N}])/iu;

const SENIOR_REGEX =
  /(?<![\p{L}\p{N}])(senior|sr\.?|staff|principal|lead|tech lead|team lead|architect|head of|director|vp|5\+\s*years?|6\+\s*years?|7\+\s*years?|8\+\s*years?|10\+\s*years?|خبير|اول|رئيس)(?![\p{L}\p{N}])/iu;

const MID_REGEX =
  /(?<![\p{L}\p{N}])(mid[\s-]level|mid|intermediate|2\+?\s*years?|3\+?\s*years?|4\+?\s*years?|2[\s\-–to]*4\s*years?|2[\s\-–to]*5\s*years?|3[\s\-–to]*5\s*years?)(?![\p{L}\p{N}])/iu;

export function classifyExperience(
  title: string,
  tags: string[],
  description = ""
): ExperienceLevel {
  const titleAndTags = normalizeText(`${title} ${tags.join(" ")}`);
  if (ENTRY_REGEX.test(titleAndTags)) return "entry";
  if (SENIOR_REGEX.test(titleAndTags)) return "senior";
  if (MID_REGEX.test(titleAndTags)) return "mid";

  if (description) {
    const cleanDesc = normalizeText(stripHtml(description).slice(0, 2000));
    if (ENTRY_REGEX.test(cleanDesc)) return "entry";
    if (MID_REGEX.test(cleanDesc)) return "mid";
    if (SENIOR_REGEX.test(cleanDesc)) return "senior";
  }

  return "unspecified";
}
