"use client"

import * as React from "react"
import { Briefcase, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export function Header() {
  const { setTheme, theme } = useTheme()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-24 items-center px-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Briefcase className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Job Board
            </h1>
            <p className="text-sm text-muted-foreground">
              Discover your next opportunity
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center space-x-4">
          <Badge variant="secondary" className="px-4 py-1.5 rounded-full text-sm font-normal text-muted-foreground bg-muted/50 border border-border/50">
            <Briefcase className="w-4 h-4 mr-2 inline-block opacity-70" />
            38 jobs <span className="mx-2">•</span> 38 tech
          </Badge>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="rounded-full w-10 h-10 bg-muted/50 border border-border/50 text-muted-foreground hover:text-foreground"
          >
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
