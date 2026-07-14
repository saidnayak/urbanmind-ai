'use client'

import * as React from "react"
import Link from "next/link"
import { AlertTriangle, RotateCcw, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

/**
 * Premium global Error Boundary recovery layout.
 */
export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  React.useEffect(() => {
    // Log the error to an error reporting service
    console.error("Global Error Boundary caught:", error)
  }, [error])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="max-w-md w-full border-destructive/30 bg-card/60 backdrop-blur-md">
        <CardHeader className="text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-4 border border-destructive/20">
            <AlertTriangle className="size-6 animate-bounce" />
          </div>
          <CardTitle className="text-xl font-bold tracking-tight">Something went wrong</CardTitle>
          <CardDescription className="text-xs">
            An unexpected error occurred during execution.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center text-xs text-muted-foreground bg-muted/40 p-4 rounded-lg border border-border/40 font-mono select-all overflow-x-auto max-h-[120px]">
          {error.message || "Unknown Runtime Failure"}
        </CardContent>
        <CardFooter className="flex gap-3 justify-center mt-6">
          <Button onClick={reset} size="sm" variant="outline" className="cursor-pointer gap-1.5">
            <RotateCcw className="size-3.5" />
            Try Again
          </Button>
          <Link href="/">
            <Button size="sm" className="cursor-pointer gap-1.5">
              <Home className="size-3.5" />
              Go Home
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
