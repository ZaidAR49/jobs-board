import { Job } from "./data";
import { classifyExperience, classifySector } from "./filters";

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
    console.error("Error fetching RemoteOK jobs:", error);
    return [];
  }
}

async function fetchJordanGovJobs(): Promise<RawJob[]> {
  try {
    const res = await fetch("https://applyjobs.spac.gov.jo/Default2.aspx", { cache: "no-store" });
    if (!res.ok) return [];
    const htmlString = await res.text();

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
  } catch (error) {
    console.error("Error fetching Jordan Gov jobs:", error);
    return [];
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
