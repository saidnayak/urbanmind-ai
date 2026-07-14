'use client'

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface ToastItem {
  id: string
  title: string
  description?: string
  type: ToastType
}

// Global toast state
const listeners: Array<(toasts: ToastItem[]) => void> = []
let toasts: ToastItem[] = []

function emit() {
  listeners.forEach(l => l([...toasts]))
}

export const toast = {
  show(item: Omit<ToastItem, 'id'>) {
    const id = Math.random().toString(36).slice(2)
    toasts = [{ ...item, id }, ...toasts].slice(0, 5)
    emit()
    setTimeout(() => toast.dismiss(id), 5000)
    return id
  },
  success(title: string, description?: string) { return this.show({ title, description, type: 'success' }) },
  error(title: string, description?: string) { return this.show({ title, description, type: 'error' }) },
  info(title: string, description?: string) { return this.show({ title, description, type: 'info' }) },
  warning(title: string, description?: string) { return this.show({ title, description, type: 'warning' }) },
  dismiss(id: string) {
    toasts = toasts.filter(t => t.id !== id)
    emit()
  },
}

const ICONS: Record<ToastType, React.ElementType> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
}

const COLORS: Record<ToastType, string> = {
  success: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  error:   'text-red-400 bg-red-500/10 border-red-500/20',
  info:    'text-blue-400 bg-blue-500/10 border-blue-500/20',
  warning: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
}

function ToastItem({ item }: { item: ToastItem }) {
  const Icon = ICONS[item.type]
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 60, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={cn(
        "flex items-start gap-3 rounded-xl border p-3 shadow-xl backdrop-blur-sm min-w-[280px] max-w-[360px]",
        "bg-card/90",
        COLORS[item.type]
      )}
    >
      <Icon className="size-4 mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground">{item.title}</p>
        {item.description && (
          <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{item.description}</p>
        )}
      </div>
      <button onClick={() => toast.dismiss(item.id)} className="text-muted-foreground hover:text-foreground transition-colors shrink-0">
        <X className="size-3.5" />
      </button>
    </motion.div>
  )
}

export function Toaster() {
  const [items, setItems] = React.useState<ToastItem[]>([])

  React.useEffect(() => {
    listeners.push(setItems)
    return () => {
      const idx = listeners.indexOf(setItems)
      if (idx > -1) listeners.splice(idx, 1)
    }
  }, [])

  return (
    <div className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {items.map(item => (
          <div key={item.id} className="pointer-events-auto">
            <ToastItem item={item} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  )
}
