import { useNavigate } from 'react-router-dom'
import { Card } from '../ui/Card'
import { useHoverLift } from '@/animations/hooks/useHoverLift'
import { ComponentType, SVGProps } from 'react'

interface ToolCardProps {
  title: string
  description: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
  route: string
  stats?: string
}

export function ToolCard({ title, description, Icon, route, stats }: ToolCardProps) {
  const navigate = useNavigate()
  const hoverRef = useHoverLift() as React.RefObject<HTMLDivElement>

  return (
    <Card
      ref={hoverRef}
      hover
      className="cursor-pointer group border-gray-200 dark:border-primary-300 hover:border-primary-400 dark:hover:border-primary-400 bg-white dark:bg-cyber-dark p-4 sm:p-6"
      onClick={() => navigate(route)}
    >
      <div className="flex items-start space-x-3 sm:space-x-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-soft group-hover:shadow-elevated">
            <Icon className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-200 transition-colors duration-200">
            {title}
          </h3>
          <p className="text-gray-600 dark:text-gray-300 text-sm mt-1 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-200 line-clamp-2">{description}</p>
          {stats && (
            <div className="mt-3 inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-0.5 rounded-full text-xs font-medium bg-success-100 dark:bg-success-900/30 text-success-800 dark:text-success-300">
              {stats}
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
