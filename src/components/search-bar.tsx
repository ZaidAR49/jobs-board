"use client";

import { RefreshCw, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { refreshJobs } from "@/actions/refresh-action";
import { useLanguage } from "@/components/language-provider";

export function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col sm:flex-row w-full gap-3 sm:gap-4 mb-5 sm:mb-8">
      <div className="relative flex-1">
        <div className="absolute inset-y-0 start-0 flex items-center ps-3.5 sm:ps-4 pointer-events-none text-muted-foreground">
          <Search className="h-4 w-4 sm:h-5 sm:w-5 opacity-70" />
        </div>
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="ps-10 sm:ps-12 h-11 sm:h-12 bg-card/40 border-border/40 focus-visible:ring-ring rounded-xl text-sm sm:text-base shadow-none"
        />
      </div>
      <form action={refreshJobs}>
        <Button 
          type="submit"
          variant="outline" 
          className="h-11 sm:h-12 px-5 sm:px-6 rounded-xl border-border/40 bg-card/40 hover:bg-muted/50 text-foreground font-medium w-full sm:w-auto"
        >
          <RefreshCw className="me-2 h-4 w-4" />
          {t.refresh}
        </Button>
      </form>
    </div>
  );
}
