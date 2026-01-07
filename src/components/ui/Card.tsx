import { ReactNode, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  className?: string
  hover?: boolean
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, className, hover = false }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'bg-white dark:bg-cyber-dark rounded-xl shadow-card border border-gray-200 dark:border-primary-300 p-6',
          hover && 'transition-all duration-300 hover:shadow-elevated hover:-translate-y-1 hover:border-primary-400 dark:hover:border-primary-400',
          className
        )}
      >
        {children}
      </div>
    )
  }
)

Card.displayName = 'Card'
