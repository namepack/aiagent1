"use client"

import { Button } from "@/components/ui/button"
import { Settings } from "lucide-react"
import { ThemeToggle } from "./theme-toggle"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

interface HeaderProps {
  onSettingsToggle: () => void
}

export function Header({ onSettingsToggle }: HeaderProps) {
  return (
    <header className="h-14 border-b border-border bg-card/50 backdrop-blur supports-backdrop-filter:bg-card/50 shrink-0 relative z-20">
      <div className="flex items-center justify-between h-full px-3 sm:px-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <SidebarTrigger />
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            onClick={onSettingsToggle}
            className={cn("h-8 w-8 p-0", "touch-manipulation active:scale-95 transition-transform")}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
