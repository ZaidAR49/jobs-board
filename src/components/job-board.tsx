"use client";

import { useState } from "react";
import { Job } from "@/lib/data";
import { JobCard } from "@/components/job-card";
import { SearchBar } from "@/components/search-bar";
import { motion, AnimatePresence, Variants } from "framer-motion";

export function JobBoard({ initialJobs }: { initialJobs: Job[] }) {
  const [search, setSearch] = useState("");

  const filteredJobs = initialJobs.filter((job) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      job.title.toLowerCase().includes(q) ||
      job.company.toLowerCase().includes(q) ||
      job.source.toLowerCase().includes(q) ||
      job.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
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
      
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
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
            className="col-span-full py-12 text-center text-muted-foreground"
          >
            No jobs found matching "{search}". Try adjusting your search or refreshing the data.
          </motion.div>
        )}
      </motion.div>
    </>
  );
}
