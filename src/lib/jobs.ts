import { Job } from "./data";

const TECH_KEYWORDS = {
  roles: [
    // English Roles
    "software engineer", "software developer", "web developer", "frontend developer",
    "front-end developer", "backend developer", "back-end developer", "full stack developer",
    "full-stack developer", "qa engineer", "quality assurance", "automation engineer",
    "test engineer", "software tester",
    // Arabic Roles
    "مطور", "مبرمج", "مهندس برمجيات", "مهندس حاسوب", "مطور ويب", "مطور واجهات",
    "فحص برمجيات", "توكيد جودة", "ضبط الجودة", "أخصائي جودة", "مهندس أتمتة", "فاحص جودة", "مبرمج مساعد"
  ],
  languages: [
    "javascript", "typescript", "sql", "جافاسكربت", "تايب سكربت", "جافا سكربت"
  ],
  frontend: [
    "react", "reactjs", "react.js", "next.js", "nextjs", "html5", "css3",
    "tailwind", "tailwindcss", "رياكت"
  ],
  backend: [
    "node.js", "nodejs", "express.js", "expressjs", "postgresql", "postgres",
    "supabase", "rest api", "نود"
  ],
  testing_qa: [
    "cypress", "appium", "selenium", "postman", "jmeter", "swagger",
    "api testing", "manual testing", "automation testing", "اختبار برمجيات", "فحص الجودة"
  ],
  cloud_tools: [
    "aws", "git", "github", "figma", "cloudinary", "vercel", "apify"
  ],
  general: [
    "software", "software development", "web development", "automation", "n8n",
    "أتمتة", "برمجة", "تقنية المعلومات"
  ]
};

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ALL_KEYWORDS = Object.values(TECH_KEYWORDS).flat();

const KEYWORD_REGEX = new RegExp(
  '(?<![\\p{L}\\p{N}])(' + ALL_KEYWORDS.map(escapeRegex).join('|') + ')(?![\\p{L}\\p{N}])',
  'giu'
);

function isTechJob(job: Partial<Job>): boolean {
  const tagsText = Array.isArray(job.tags) ? job.tags.join(' ') : '';
  const searchText = `${job.title || ''} ${job.company || ''} ${tagsText}`.toLowerCase();
  const matches = searchText.match(KEYWORD_REGEX) || [];
  const uniqueMatches = [...new Set(matches.map(m => m.toLowerCase()))];
  return uniqueMatches.length > 0;
}

// Ensure unique IDs
let idCounter = 0;
function generateId() {
  idCounter += 1;
  return `job_${idCounter}_${Date.now()}`;
}

async function fetchRemotiveJobs(): Promise<Job[]> {
  try {
    const res = await fetch("https://remotive.com/api/remote-jobs", { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const data = await res.json();
    
    if (!data || !Array.isArray(data.jobs)) return [];
    
    return data.jobs.map((job: any) => ({
      id: job.id ? String(job.id) : generateId(),
      title: job.title || "Untitled",
      company: job.company_name || "Unknown",
      url: job.url || "",
      applyUrl: job.url || "",
      source: "Remotive",
      tags: Array.isArray(job.tags) ? job.tags : [],
      category: "Tech"
    }));
  } catch (error) {
    console.error("Error fetching Remotive jobs:", error);
    return [];
  }
}

async function fetchRemoteOkJobs(): Promise<Job[]> {
  try {
    const res = await fetch("https://remoteok.com/api", { 
      headers: { "User-Agent": "Mozilla/5.0" },
      next: { revalidate: 3600 } 
    });
    if (!res.ok) return [];
    const data = await res.json();
    
    if (!Array.isArray(data)) return [];
    
    const output: Job[] = [];
    for (const job of data) {
      if (job.legal) continue; // Skip legal notice
      
      if (job.position && job.company) {
        const url = job.url ? `https://remoteok.com${job.url}` : (job.apply_url || "");
        output.push({
          id: job.id ? String(job.id) : generateId(),
          title: job.position,
          company: job.company,
          url: url,
          applyUrl: url,
          source: "RemoteOK",
          tags: Array.isArray(job.tags) ? job.tags : [],
          category: "Tech"
        });
      }
    }
    return output;
  } catch (error) {
    console.error("Error fetching RemoteOK jobs:", error);
    return [];
  }
}

async function fetchJordanGovJobs(): Promise<Job[]> {
  try {
    const res = await fetch("https://applyjobs.spac.gov.jo/Default2.aspx", { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const htmlString = await res.text();
    
    const jobsMap = new Map<string, Job>();
    const regex = /<a\s+href="(JobDet\.aspx\?JobID=(\d+))">([^<]+)<\/a>/g;
    let match;

    while ((match = regex.exec(htmlString)) !== null) {
      const path = match[1].trim();
      const jobId = match[2];
      let fullText = match[3].trim();

      if (fullText === 'تفاصيل') continue;

      const parts = fullText.split('/');
      let company = "Government of Jordan";
      let title = fullText;
      
      if (parts.length > 1) {
        company = parts.pop()?.trim() || "Government of Jordan";
        title = parts.join(' / ').trim();

        if (title.startsWith('-')) {
          title = title.substring(1).trim();
        }
      }

      if (!jobsMap.has(jobId)) {
        jobsMap.set(jobId, {
          id: `jordan_gov_${jobId}`,
          title: title,
          company: company,
          url: `https://applyjobs.spac.gov.jo/${path}`,
          applyUrl: `https://applyjobs.spac.gov.jo/${path}`,
          source: "SPAC Jordan",
          tags: [],
          category: "Tech"
        });
      }
    }

    return Array.from(jobsMap.values());
  } catch (error) {
    console.error("Error fetching Jordan Gov jobs:", error);
    return [];
  }
}

export async function getAggregatedJobs(): Promise<Job[]> {
  const [remotive, remoteOk, jordanGov] = await Promise.allSettled([
    fetchRemotiveJobs(),
    fetchRemoteOkJobs(),
    fetchJordanGovJobs()
  ]);

  let allJobs: Job[] = [];

  if (remotive.status === "fulfilled") allJobs = allJobs.concat(remotive.value);
  if (remoteOk.status === "fulfilled") allJobs = allJobs.concat(remoteOk.value);
  if (jordanGov.status === "fulfilled") allJobs = allJobs.concat(jordanGov.value);

  // Filter tech jobs
  return allJobs.filter(isTechJob);
}
