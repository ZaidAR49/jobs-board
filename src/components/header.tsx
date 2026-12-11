"use client"

import * as React from "react"
import Image from "next/image"
import { Briefcase, Languages, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/components/language-provider"
import logo from "@/app/icon.svg"

export function Header({ jobCount = 0 }: { jobCount?: number }) {
  const { setTheme, theme } = useTheme()
  const { t, toggleLocale } = useLanguage()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 sm:h-20 md:h-24 items-center gap-2 px-3 sm:px-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <Image
            src={logo}
            alt={t.brandTitle}
            width={48}
            height={48}
            priority
            className="h-10 w-10 sm:h-12 sm:w-12 shrink-0 rounded-xl object-cover border border-border/40"
          />
          <div className="flex flex-col min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-foreground truncate">
              {t.brandTitle}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground truncate hidden sm:block">
              {t.brandSubtitle}
            </p>
          </div>
        </div>

        <div className="ms-auto flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Badge variant="secondary" className="px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-normal text-muted-foreground bg-muted/50 border border-border/50">
            <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4 me-1.5 sm:me-2 inline-block opacity-70" />
            {t.jobsCount(jobCount)}
          </Badge>

          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLocale}
            aria-label={t.switchLanguageAria}
            className="rounded-full h-9 sm:h-10 px-2.5 sm:px-3.5 bg-muted/50 border border-border/50 text-muted-foreground hover:text-foreground text-xs sm:text-sm font-medium"
          >
            <Languages className="h-4 w-4 me-1.5" />
            {t.switchLanguage}
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="rounded-full w-9 h-9 sm:w-10 sm:h-10 bg-muted/50 border border-border/50 text-muted-foreground hover:text-foreground"
          >
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">{t.toggleTheme}</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
