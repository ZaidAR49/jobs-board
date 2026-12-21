import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SPAC_URL = "https://applyjobs.spac.gov.jo/Default2.aspx";
const OUTPUT_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/data/spac-jordan.json"
);

function parseJordanGovHtml(htmlString) {
  const jobsMap = new Map();
  const regex = /<a\s+href="(JobDet\.aspx\?JobID=(\d+))">([^<]+)<\/a>/g;
  let match;

  while ((match = regex.exec(htmlString)) !== null) {
    const jobPath = match[1].trim();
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
        applyUrl: `https://applyjobs.spac.gov.jo/${jobPath}`,
        source: "SPAC Jordan",
        tags: []
      });
    }
  }

  return Array.from(jobsMap.values());
}

async function main() {
  const res = await fetch(SPAC_URL, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "ar,en-US;q=0.9,en;q=0.8"
    },
    signal: AbortSignal.timeout(15000)
  });

  if (!res.ok) {
    throw new Error(`SPAC request failed: ${res.status} ${res.statusText}`);
  }

  const html = await res.text();
  const jobs = parseJordanGovHtml(html);

  if (jobs.length === 0) {
    throw new Error("Parsed 0 jobs from SPAC Jordan; aborting to avoid overwriting snapshot.");
  }

  const payload = {
    updatedAt: new Date().toISOString(),
    jobs
  };

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`Saved ${jobs.length} SPAC Jordan jobs to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error("Failed to sync SPAC Jordan jobs:", err);
  process.exit(1);
});
