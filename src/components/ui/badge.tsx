import * as React from "react"
import { cn } from "@/lib/utils"

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'outline' | 'secondary'
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  default:     'bg-primary/10 text-primary border-primary/20',
  success:     'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  warning:     'bg-amber-500/10 text-amber-400 border-amber-500/20',
  destructive: 'bg-red-500/10 text-red-400 border-red-500/20',
  outline:     'bg-transparent text-muted-foreground border-border/60',
  secondary:   'bg-muted/40 text-muted-foreground border-border/40',
}

export function Badge({ variant = 'default', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
