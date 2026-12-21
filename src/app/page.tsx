import { Header } from "@/components/header";
import { JobBoard } from "@/components/job-board";
import { getAggregatedJobs } from "@/lib/jobs";

export const dynamic = "force-dynamic";

export default async function Home() {
  const jobs = await getAggregatedJobs();

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      <Header jobCount={jobs.length} />
      
      <main className="flex-1 container max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-8 md:py-12">
        <JobBoard initialJobs={jobs} />
      </main>
    </div>
  );
}
