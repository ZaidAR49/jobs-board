import { Building2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Job } from "@/lib/data";

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Card className="flex flex-col h-full bg-card/40 border-border/40 hover:border-border/80 transition-colors shadow-none rounded-2xl">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-4">
        <h2 className="font-semibold text-lg leading-tight text-foreground/90">
          {job.title}
        </h2>
        <Badge variant="secondary" className="bg-muted/50 text-muted-foreground hover:bg-muted/60 text-xs font-medium px-2.5 py-0.5 rounded-full shrink-0">
          {job.category}
        </Badge>
      </CardHeader>
      
      <CardContent className="flex-1 pb-6">
        <div className="flex flex-col gap-2 mb-6 text-sm text-muted-foreground/80 font-medium">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 opacity-70" />
            <span>{job.company}</span>
          </div>
          <div className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4 opacity-70" />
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
          Apply Now
          <ExternalLink className="w-4 h-4 ml-2" />
        </a>
      </CardFooter>
    </Card>
  );
}
