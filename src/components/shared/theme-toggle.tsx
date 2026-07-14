'use client'

import * as React from "react"
import { useTheme } from "next-themes"
import { Sun, Moon } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * Animated theme selector button.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Ensure mounting to prevent hydration mismatches
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <Button variant="ghost" size="icon" className="size-8" disabled />
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-8 rounded-lg cursor-pointer text-muted-foreground hover:text-foreground"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle Theme"
    >
      {theme === "dark" ? (
        <Sun className="size-4 transition-all duration-300 rotate-0 scale-100" />
      ) : (
        <Moon className="size-4 transition-all duration-300 rotate-0 scale-100" />
      )}
    </Button>
  )
}
