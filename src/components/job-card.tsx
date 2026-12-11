"use client";

import { Building2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Job } from "@/lib/data";
import { useLanguage } from "@/components/language-provider";

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  const { t } = useLanguage();
  const sectorLabel = t.sectors[job.sector] ?? job.category;
  const experienceLabel = t.experiences[job.experience];

  return (
    <Card className="flex flex-col h-full bg-card/40 border-border/40 hover:border-border/80 transition-colors shadow-none rounded-2xl">
      <CardHeader className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3 space-y-0 pb-3 sm:pb-4">
        <h2 className="font-semibold text-base sm:text-lg leading-snug sm:leading-tight text-foreground/90 break-words">
          {job.title}
        </h2>
        <div className="flex flex-row flex-wrap sm:flex-col items-start sm:items-end gap-1.5 shrink-0">
          <Badge variant="secondary" className="bg-muted/50 text-muted-foreground hover:bg-muted/60 text-xs font-medium px-2.5 py-0.5 rounded-full">
            {sectorLabel}
          </Badge>
          {job.experience !== "unspecified" && (
            <Badge variant="outline" className="bg-background/40 border-border/40 text-muted-foreground text-[11px] font-normal px-2 py-0.5 rounded-full">
              {experienceLabel}
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 pb-4 sm:pb-6">
        <div className="flex flex-col gap-2 mb-4 sm:mb-6 text-sm text-muted-foreground/80 font-medium">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="w-4 h-4 opacity-70 shrink-0" />
            <span className="break-words">{job.company}</span>
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <ExternalLink className="w-4 h-4 opacity-70 shrink-0" />
            <span>{job.source}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {job.tags.slice(0, 5).map((tag) => (
            <Badge 
              key={tag} 
              variant="outline" 
              className="bg-background/40 border-border/40 text-muted-foreground hover:text-foreground font-normal rounded-full px-3 py-1"
            >
              {tag}
            </Badge>
          ))}
          {job.tags.length > 5 && (
            <Badge 
              variant="outline" 
              className="bg-background/40 border-border/40 text-muted-foreground font-normal rounded-full px-3 py-1"
            >
              +{job.tags.length - 5}
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <a 
          href={job.applyUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className={buttonVariants({ className: "w-full bg-foreground text-background hover:bg-foreground/90 font-medium rounded-xl h-11" })}
        >
          {t.applyNow}
          <ExternalLink className="w-4 h-4 ms-2" />
        </a>
      </CardFooter>
    </Card>
  );
}
