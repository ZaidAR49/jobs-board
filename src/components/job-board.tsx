"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { ExperienceLevel, Job, SectorId } from "@/lib/data";
import { EXPERIENCE_OPTIONS, normalizeText, SECTORS } from "@/lib/filters";
import { JobCard } from "@/components/job-card";
import { SearchBar } from "@/components/search-bar";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { ChevronDown, RotateCcw, SlidersHorizontal } from "lucide-react";

type SectorFilter = SectorId | "all";
type ExperienceFilter = ExperienceLevel | "all";

interface StoredFilters {
  search: string;
  sector: SectorFilter;
  experience: ExperienceFilter;
  source: string;
}

const FILTERS_STORAGE_KEY = "jobs-board-filters";
const FILTERS_EVENT = "jobs-board-filters-change";

const DEFAULT_FILTERS: StoredFilters = {
  search: "",
  sector: "all",
  experience: "all",
  source: "all"
};

const VALID_SECTORS = new Set<string>(["all", ...SECTORS.map((s) => s.id)]);
const VALID_EXPERIENCES = new Set<string>(EXPERIENCE_OPTIONS.map((o) => o.value));

let cachedRawFilters: string | null = null;
let cachedParsedFilters: StoredFilters = DEFAULT_FILTERS;

function getFiltersSnapshot(): StoredFilters {
  try {
    const raw = localStorage.getItem(FILTERS_STORAGE_KEY);
    if (!raw) return DEFAULT_FILTERS;
    if (raw === cachedRawFilters) return cachedParsedFilters;

    const parsed = JSON.parse(raw) as Partial<StoredFilters>;
    cachedRawFilters = raw;
    cachedParsedFilters = {
      search: typeof parsed.search === "string" ? parsed.search : "",
      sector:
        typeof parsed.sector === "string" && VALID_SECTORS.has(parsed.sector)
          ? (parsed.sector as SectorFilter)
          : "all",
      experience:
        typeof parsed.experience === "string" && VALID_EXPERIENCES.has(parsed.experience)
          ? (parsed.experience as ExperienceFilter)
          : "all",
      source: typeof parsed.source === "string" && parsed.source ? parsed.source : "all"
    };
    return cachedParsedFilters;
  } catch {
    return DEFAULT_FILTERS;
  }
}

function getServerFiltersSnapshot(): StoredFilters {
  return DEFAULT_FILTERS;
}

function subscribeFilters(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === FILTERS_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(FILTERS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(FILTERS_EVENT, callback);
  };
}

function saveFilters(next: StoredFilters) {
  try {
    const raw = JSON.stringify(next);
    cachedRawFilters = raw;
    cachedParsedFilters = next;
    localStorage.setItem(FILTERS_STORAGE_KEY, raw);
    window.dispatchEvent(new Event(FILTERS_EVENT));
  } catch {
    // ignore storage access issues
  }
}

export function JobBoard({ initialJobs }: { initialJobs: Job[] }) {
  const { t } = useLanguage();
  const filters = useSyncExternalStore(
    subscribeFilters,
    getFiltersSnapshot,
    getServerFiltersSnapshot
  );
  const { search, sector, experience, source } = filters;
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const updateFilters = useCallback((patch: Partial<StoredFilters>) => {
    saveFilters({ ...getFiltersSnapshot(), ...patch });
  }, []);

  const setSearch = useCallback((v: string) => updateFilters({ search: v }), [updateFilters]);
  const setSector = useCallback((v: SectorFilter) => updateFilters({ sector: v }), [updateFilters]);
  const setExperience = useCallback(
    (v: ExperienceFilter) => updateFilters({ experience: v }),
    [updateFilters]
  );
  const setSource = useCallback((v: string) => updateFilters({ source: v }), [updateFilters]);

  const sources = useMemo(() => {
    const unique = Array.from(new Set(initialJobs.map((j) => j.source)));
    return unique.sort();
  }, [initialJobs]);

  const activeSource = source === "all" || sources.includes(source) ? source : "all";

  const filteredJobs = useMemo(() => {
    const q = normalizeText(search.trim());
    return initialJobs.filter((job) => {
      if (sector !== "all" && job.sector !== sector) return false;
      if (experience !== "all" && job.experience !== experience) return false;
      if (activeSource !== "all" && job.source !== activeSource) return false;

      if (!q) return true;
      return (
        normalizeText(job.title).includes(q) ||
        normalizeText(job.company).includes(q) ||
        normalizeText(job.source).includes(q) ||
        normalizeText(job.category).includes(q) ||
        normalizeText(t.sectors[job.sector] ?? "").includes(q) ||
        job.tags.some((tag) => normalizeText(tag).includes(q))
      );
    });
  }, [initialJobs, search, sector, experience, activeSource, t]);

  const activeFilterCount =
    (sector !== "all" ? 1 : 0) +
    (experience !== "all" ? 1 : 0) +
    (activeSource !== "all" ? 1 : 0);

  const hasActiveFilters = search.trim() !== "" || activeFilterCount > 0;

  const resetFilters = useCallback(() => {
    saveFilters(DEFAULT_FILTERS);
  }, []);

  const summary = t.showingOf(filteredJobs.length, initialJobs.length);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
    exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } }
  };

  return (
    <>
      <SearchBar value={search} onChange={setSearch} />

      {/* Mobile Filter Toggle & Summary Bar */}
      <div className="flex sm:hidden items-center justify-between gap-2 mb-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          className="rounded-xl h-9 px-3.5 text-xs border-border/40 bg-card/40"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 me-2" />
          {t.filters}
          {activeFilterCount > 0 && (
            <span className="ms-1.5 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground px-1.5 py-0.2 text-[10px] font-semibold">
              {activeFilterCount}
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 ms-1.5 transition-transform ${
              mobileFiltersOpen ? "rotate-180" : ""
            }`}
          />
        </Button>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>
            <strong className="text-foreground">{filteredJobs.length}</strong> / {initialJobs.length}
          </span>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="sr-only">{t.resetFilters}</span>
            </Button>
          )}
        </div>
      </div>

      <div
        className={`${
          mobileFiltersOpen ? "flex" : "hidden"
        } sm:flex flex-col gap-3 sm:gap-4 mb-6 sm:mb-8 p-3.5 sm:p-4 rounded-2xl bg-card/30 border border-border/40`}
      >
        {/* Sector Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground shrink-0 sm:me-1">
            {t.sector}
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap sm:overflow-visible">
            <Button
              type="button"
              size="sm"
              variant={sector === "all" ? "default" : "outline"}
              onClick={() => setSector("all")}
              className="rounded-full h-8 px-3.5 text-xs shrink-0"
            >
              {t.allSectors}
            </Button>
            {SECTORS.map((s) => (
              <Button
                key={s.id}
                type="button"
                size="sm"
                variant={sector === s.id ? "default" : "outline"}
                onClick={() => setSector(s.id)}
                className="rounded-full h-8 px-3.5 text-xs shrink-0"
              >
                {t.sectors[s.id]}
              </Button>
            ))}
          </div>
        </div>

        {/* Experience & Platform Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 pt-2 border-t border-border/30">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground shrink-0 sm:me-1">
              {t.experience}
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap sm:overflow-visible">
              {EXPERIENCE_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  type="button"
                  size="sm"
                  variant={experience === opt.value ? "default" : "outline"}
                  onClick={() => setExperience(opt.value)}
                  className="rounded-full h-8 px-3 text-xs shrink-0"
                >
                  {t.experiences[opt.value]}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-border/30">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground shrink-0 sm:me-1">
              {t.platform}
            </span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap sm:overflow-visible">
              <Button
                type="button"
                size="sm"
                variant={activeSource === "all" ? "default" : "outline"}
                onClick={() => setSource("all")}
                className="rounded-full h-8 px-3 text-xs shrink-0"
              >
                {t.allPlatforms}
              </Button>
              {sources.map((src) => (
                <Button
                  key={src}
                  type="button"
                  size="sm"
                  variant={activeSource === src ? "default" : "outline"}
                  onClick={() => setSource(src)}
                  className="rounded-full h-8 px-3 text-xs shrink-0"
                >
                  {src}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Desktop Summary & Reset */}
        <div className="hidden sm:flex items-center justify-between text-xs text-muted-foreground pt-1">
          <span>
            {summary.prefix} <strong className="text-foreground">{summary.shown}</strong>{" "}
            {summary.middle} {summary.total} {summary.suffix}
          </span>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="w-3.5 h-3.5 me-1.5" />
              {t.resetFilters}
            </Button>
          )}
        </div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredJobs.map((job) => (
            <motion.div
              key={job.id}
              variants={itemVariants}
              initial="hidden"
              animate="show"
              exit="exit"
              layout
            >
              <JobCard job={job} />
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredJobs.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full py-12 text-center text-muted-foreground text-sm sm:text-base"
          >
            {t.emptyState}
          </motion.div>
        )}
      </motion.div>
    </>
  );
}
