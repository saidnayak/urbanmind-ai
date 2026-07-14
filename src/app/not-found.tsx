'use client'

import Link from "next/link"
import { Compass, HelpCircle, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

/**
 * Premium 404 page.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      {/* Glow decorations */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 size-80 rounded-full bg-primary/10 blur-[100px] pointer-events-none" />

      <Card className="max-w-md w-full border-border/40 bg-card/60 backdrop-blur-md relative z-10 text-center shadow-2xl">
        <CardHeader>
          <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4 border border-primary/20">
            <Compass className="size-6 animate-pulse" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">404 — Lost in Space</CardTitle>
          <CardDescription className="text-xs">
            The page you are looking for doesn't exist or has been relocated.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-xs text-muted-foreground leading-relaxed px-6">
          Perhaps the urban grid was miscalculated. Use the links below to safely navigate back to the main spatial dashboard.
        </CardContent>
        <CardFooter className="flex flex-col gap-2 justify-center mt-4">
          <Link href="/dashboard" className="w-full">
            <Button size="sm" className="w-full cursor-pointer gap-1">
              Go to Dashboard
              <ArrowRight className="size-3.5" />
            </Button>
          </Link>
          <Link href="/" className="w-full">
            <Button size="sm" variant="ghost" className="w-full cursor-pointer gap-1 text-muted-foreground hover:text-foreground">
              <HelpCircle className="size-3.5" />
              View Documentation
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
