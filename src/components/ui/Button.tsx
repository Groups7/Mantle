import { ReactNode, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, variant = 'primary', size = 'md', className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none hover:shadow-md active:scale-95',
          {
            'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:from-primary-600 hover:to-primary-700 focus:ring-primary-400 shadow-soft hover:shadow-elevated': variant === 'primary',
            'bg-gray-100 dark:bg-cyber-dark text-gray-900 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-cyber-black focus:ring-primary-400': variant === 'secondary',
            'border-2 border-primary-400 dark:border-primary-400 bg-white dark:bg-cyber-dark text-primary-700 dark:text-primary-200 hover:bg-primary-50 dark:hover:bg-primary-500/10 hover:border-primary-500 dark:hover:border-primary-300 focus:ring-primary-400': variant === 'outline',
            'text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-200 hover:bg-gray-50 dark:hover:bg-primary-500/10 focus:ring-primary-400': variant === 'ghost',
          },
          {
            'px-3 py-2 text-sm': size === 'sm',
            'px-4 py-2 text-sm': size === 'md',
            'px-6 py-3 text-base': size === 'lg',
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
