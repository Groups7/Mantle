import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/utils'
import { useHoverLift } from '@/animations/hooks/useHoverLift'
import type { RefObject } from 'react'

interface TemplateCardProps {
  title: string
  description: string
  sections: string[]
  isSelected: boolean
  onSelect: () => void
}

export function TemplateCard({
  title,
  description,
  sections,
  isSelected,
  onSelect,
}: TemplateCardProps) {
  const hoverRef = useHoverLift() as RefObject<HTMLDivElement>

  return (
    <Card
      ref={hoverRef}
      hover
      className={cn(
        'cursor-pointer border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark transition-all',
        isSelected && 'border-primary-500 ring-2 ring-primary-200 dark:ring-primary-500/30'
      )}
      onClick={onSelect}
    >
      <div className="space-y-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {sections.map((section) => (
            <span
              key={section}
              className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-cyber-dark text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-primary-300"
            >
              {section}
            </span>
          ))}
        </div>
      </div>
    </Card>
  )
}
