"use client";

import { RefreshCw, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { refreshJobs } from "@/actions/refresh-action";

export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col sm:flex-row w-full gap-4 mb-8">
      <div className="relative flex-1">
        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-muted-foreground">
          <Search className="h-5 w-5 opacity-70" />
        </div>
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by title, company, source, or keyword..."
          className="pl-12 h-12 bg-card/40 border-border/40 focus-visible:ring-ring rounded-xl text-base shadow-none"
        />
      </div>
      <form action={refreshJobs}>
        <Button 
          type="submit"
          variant="outline" 
          className="h-12 px-6 rounded-xl border-border/40 bg-card/40 hover:bg-muted/50 text-foreground font-medium w-full sm:w-auto"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </form>
    </div>
  );
}
