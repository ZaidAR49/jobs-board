import { Header } from "@/components/header";
import { SearchBar } from "@/components/search-bar";
import { JobCard } from "@/components/job-card";
import { getAggregatedJobs } from "@/lib/jobs";

export default async function Home() {
  const jobs = await getAggregatedJobs();

  return (
    <div className="min-h-screen flex flex-col relative">
      <Header />
      
      <main className="flex-1 container max-w-7xl mx-auto px-4 py-8 md:py-12">
        <SearchBar />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
          {jobs.length === 0 && (
            <div className="col-span-full py-12 text-center text-muted-foreground">
              No jobs found. Try refreshing or check back later.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
