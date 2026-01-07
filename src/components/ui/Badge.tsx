import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps {
  children: ReactNode
  variant?: 'default' | 'success' | 'warning' | 'error'
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        {
          'bg-gray-100 dark:bg-cyber-dark text-gray-800 dark:text-gray-300': variant === 'default',
          'bg-success-900/30 dark:bg-success-900/30 text-success-300 dark:text-success-300': variant === 'success',
          'bg-warning-900/30 dark:bg-warning-900/30 text-warning-300 dark:text-warning-300': variant === 'warning',
          'bg-accent-900/30 dark:bg-accent-900/30 text-accent-300 dark:text-accent-300': variant === 'error',
        },
        className
      )}
    >
      {children}
    </span>
  )
}
