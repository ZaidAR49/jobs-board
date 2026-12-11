import { ExperienceLevel, SectorId } from "./data";

export type Locale = "en" | "ar";

export const TRANSLATIONS = {
  en: {
    brandTitle: "Job Board",
    brandSubtitle: "Discover your next opportunity",
    jobsCount: (count: number) => `${count} jobs`,
    toggleTheme: "Toggle theme",
    switchLanguage: "العربية",
    switchLanguageAria: "Switch language to Arabic",
    searchPlaceholder: "Search by title, company, source, or keyword...",
    refresh: "Refresh",
    filters: "Filters",
    sector: "Sector",
    allSectors: "All Sectors",
    experience: "Experience",
    platform: "Platform",
    allPlatforms: "All",
    resetFilters: "Reset filters",
    showingOf: (shown: number, total: number) => ({
      prefix: "Showing",
      middle: "of",
      suffix: "jobs",
      shown,
      total
    }),
    emptyState:
      "No jobs found matching your current filters. Try adjusting or resetting your filters.",
    applyNow: "Apply Now",
    sectors: {
      software: "Software & Full Stack",
      cybersecurity: "Cybersecurity",
      "data-ai": "Data & AI",
      "qa-testing": "QA & Testing",
      "devops-cloud": "DevOps & Cloud"
    } satisfies Record<SectorId, string>,
    experiences: {
      all: "All Experience",
      entry: "Entry / 0–1 yrs",
      mid: "Mid Level",
      senior: "Senior / Lead",
      unspecified: "Unspecified"
    } satisfies Record<ExperienceLevel | "all", string>
  },
  ar: {
    brandTitle: "لوحة الوظائف",
    brandSubtitle: "اكتشف فرصتك الوظيفية القادمة",
    jobsCount: (count: number) => `${count} وظيفة`,
    toggleTheme: "تبديل المظهر",
    switchLanguage: "EN",
    switchLanguageAria: "التبديل إلى اللغة الإنجليزية",
    searchPlaceholder: "ابحث بالمسمى الوظيفي، الشركة، المنصة، أو كلمة مفتاحية...",
    refresh: "تحديث",
    filters: "التصفية",
    sector: "المجال",
    allSectors: "كل المجالات",
    experience: "الخبرة",
    platform: "المنصة",
    allPlatforms: "الكل",
    resetFilters: "إعادة ضبط",
    showingOf: (shown: number, total: number) => ({
      prefix: "عرض",
      middle: "من أصل",
      suffix: "وظيفة",
      shown,
      total
    }),
    emptyState:
      "لم يتم العثور على وظائف مطابقة للتصفية الحالية. جرّب تعديل الخيارات أو إعادة ضبطها.",
    applyNow: "قدّم الآن",
    sectors: {
      software: "البرمجيات والويب المتكامل",
      cybersecurity: "الأمن السيبراني",
      "data-ai": "البيانات والذكاء الاصطناعي",
      "qa-testing": "ضمان الجودة والاختبار",
      "devops-cloud": "الحوسبة السحابية و DevOps"
    } satisfies Record<SectorId, string>,
    experiences: {
      all: "كل المستويات",
      entry: "مبتدئ / 0–1 سنة",
      mid: "خبرة متوسطة",
      senior: "خبير / قيادي",
      unspecified: "غير محدد"
    } satisfies Record<ExperienceLevel | "all", string>
  }
} as const;
