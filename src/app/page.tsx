import { Header } from "@/components/header";
import { JobBoard } from "@/components/job-board";
import { getAggregatedJobs } from "@/lib/jobs";

export default async function Home() {
  const jobs = await getAggregatedJobs();

  return (
    <div className="min-h-screen flex flex-col relative">
      <Header />
      
      <main className="flex-1 container max-w-7xl mx-auto px-4 py-8 md:py-12">
        <JobBoard initialJobs={jobs} />
      </main>
    </div>
  );
}
