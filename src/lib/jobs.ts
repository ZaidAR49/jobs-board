import { unstable_rethrow } from "next/navigation";
import { Job } from "./data";
import { classifyExperience, classifySector } from "./filters";
import spacSnapshot from "@/data/spac-jordan.json";

interface RawJob {
  id: string;
  title: string;
  company: string;
  applyUrl: string;
  source: string;
  tags: string[];
  description?: string;
}

interface JobSourceAdapter {
  name: string;
  fetch: () => Promise<RawJob[]>;
}

let idCounter = 0;
function generateId() {
  idCounter += 1;
  return `job_${idCounter}_${Date.now()}`;
}

interface RemotiveJob {
  id?: string | number;
  title?: string;
  company_name?: string;
  url?: string;
  tags?: string[];
  description?: string;
}

async function fetchRemotiveJobs(): Promise<RawJob[]> {
  try {
    const res = await fetch("https://remotive.com/api/remote-jobs", { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();

    if (!data || !Array.isArray(data.jobs)) return [];

    return (data.jobs as RemotiveJob[]).map((job) => ({
      id: job.id ? `remotive_${job.id}` : generateId(),
      title: job.title || "Untitled",
      company: job.company_name || "Unknown",
      applyUrl: job.url || "",
      source: "Remotive",
      tags: Array.isArray(job.tags) ? job.tags : [],
      description: typeof job.description === "string" ? job.description : ""
    }));
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error fetching Remotive jobs:", error);
    return [];
  }
}

async function fetchRemoteOkJobs(): Promise<RawJob[]> {
  try {
    const res = await fetch("https://remoteok.com/api", {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store"
    });
    if (!res.ok) return [];
    const data = await res.json();

    if (!Array.isArray(data)) return [];

    const output: RawJob[] = [];
    for (const job of data) {
      if (job.legal) continue;

      if (job.position && job.company) {
        const url = job.url ? `https://remoteok.com${job.url}` : job.apply_url || "";
        output.push({
          id: job.id ? `remoteok_${job.id}` : generateId(),
          title: job.position,
          company: job.company,
          applyUrl: url,
          source: "RemoteOK",
          tags: Array.isArray(job.tags) ? job.tags : [],
          description: typeof job.description === "string" ? job.description : ""
        });
      }
    }
    return output;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error fetching RemoteOK jobs:", error);
    return [];
  }
}

const SPAC_URL = "https://applyjobs.spac.gov.jo/Default2.aspx";
const SPAC_TIMEOUT_MS = 8000;
const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "ar,en-US;q=0.9,en;q=0.8"
};

function parseJordanGovHtml(htmlString: string): RawJob[] {
  const jobsMap = new Map<string, RawJob>();
  const regex = /<a\s+href="(JobDet\.aspx\?JobID=(\d+))">([^<]+)<\/a>/g;
  let match;

  while ((match = regex.exec(htmlString)) !== null) {
    const path = match[1].trim();
    const jobId = match[2];
    const fullText = match[3].trim();

    if (fullText === "تفاصيل") continue;

    const parts = fullText.split("/");
    let company = "Government of Jordan";
    let title = fullText;

    if (parts.length > 1) {
      company = parts.pop()?.trim() || "Government of Jordan";
      title = parts.join(" / ").trim();

      if (title.startsWith("-")) {
        title = title.substring(1).trim();
      }
    }

    if (!jobsMap.has(jobId)) {
      jobsMap.set(jobId, {
        id: `jordan_gov_${jobId}`,
        title,
        company,
        applyUrl: `https://applyjobs.spac.gov.jo/${path}`,
        source: "SPAC Jordan",
        tags: []
      });
    }
  }

  return Array.from(jobsMap.values());
}

function getSpacFallbackJobs(): RawJob[] {
  const jobs = (spacSnapshot?.jobs ?? []) as RawJob[];
  if (jobs.length > 0) {
    console.warn(
      `Using bundled SPAC Jordan snapshot (${jobs.length} jobs from ${spacSnapshot.updatedAt})`
    );
  }
  return jobs;
}

async function fetchJordanGovJobs(): Promise<RawJob[]> {
  const feedUrl = process.env.SPAC_JOBS_FEED_URL?.trim();

  if (feedUrl) {
    try {
      const res = await fetch(feedUrl, {
        cache: "no-store",
        signal: AbortSignal.timeout(SPAC_TIMEOUT_MS)
      });
      if (!res.ok) {
        console.error(
          `SPAC feed URL failed: ${res.status} ${res.statusText} (${feedUrl})`
        );
        return getSpacFallbackJobs();
      }
      const data = await res.json();
      const rawJobs: unknown = Array.isArray(data) ? data : data?.jobs;
      if (Array.isArray(rawJobs) && rawJobs.length > 0) {
        return rawJobs as RawJob[];
      }
      console.warn(`SPAC feed URL returned no jobs (${feedUrl})`);
      return getSpacFallbackJobs();
    } catch (error) {
      unstable_rethrow(error);
      console.error(`Error fetching SPAC feed URL (${feedUrl}):`, error);
      return getSpacFallbackJobs();
    }
  }

  try {
    const res = await fetch(SPAC_URL, {
      headers: BROWSER_HEADERS,
      cache: "no-store",
      signal: AbortSignal.timeout(SPAC_TIMEOUT_MS)
    });
    if (!res.ok) {
      console.error(`Error fetching Jordan Gov jobs: HTTP ${res.status} ${res.statusText}`);
      return getSpacFallbackJobs();
    }

    const htmlString = await res.text();
    const jobs = parseJordanGovHtml(htmlString);
    if (jobs.length === 0) {
      console.error(
        `Jordan Gov HTML returned 0 parsed jobs (length=${htmlString.length})`
      );
      return getSpacFallbackJobs();
    }
    return jobs;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error fetching Jordan Gov jobs:", error);
    return getSpacFallbackJobs();
  }
}

// Registry of built-in job sources (easy to extend with RSS or other adapters later)
const JOB_SOURCES: JobSourceAdapter[] = [
  { name: "Remotive", fetch: fetchRemotiveJobs },
  { name: "RemoteOK", fetch: fetchRemoteOkJobs },
  { name: "SPAC Jordan", fetch: fetchJordanGovJobs }
];

function normalizeJob(raw: RawJob): Job | null {
  const sectorMatch = classifySector(raw.title, raw.tags, raw.description);
  if (!sectorMatch) return null;

  return {
    id: raw.id,
    title: raw.title,
    company: raw.company,
    applyUrl: raw.applyUrl,
    source: raw.source,
    tags: raw.tags,
    sector: sectorMatch.sector,
    category: sectorMatch.category,
    experience: classifyExperience(raw.title, raw.tags, raw.description)
  };
}

export async function getAggregatedJobs(): Promise<Job[]> {
  const results = await Promise.allSettled(JOB_SOURCES.map((s) => s.fetch()));

  const jobs: Job[] = [];
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    for (const raw of result.value) {
      const normalized = normalizeJob(raw);
      if (normalized) jobs.push(normalized);
    }
  }

  return jobs;
}
