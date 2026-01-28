import { useRevealList } from '@/animations/hooks/useRevealList'
import { TemplateCard } from './TemplateCard'
import { TemplateKey } from '@/types/domain'

export interface TemplateOption {
  key: TemplateKey
  title: string
  description: string
  sections: string[]
}

interface StepTemplateProps {
  templates: TemplateOption[]
  selectedKey?: TemplateKey
  onSelect: (key: TemplateKey) => void
  error?: string
  showErrors?: boolean
}

export function StepTemplate({
  templates,
  selectedKey,
  onSelect,
  error,
  showErrors,
}: StepTemplateProps) {
  const listRef = useRevealList()

  return (
    <div className="space-y-4">
      <div ref={listRef} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((template) => (
          <TemplateCard
            key={template.key}
            title={template.title}
            description={template.description}
            sections={template.sections}
            isSelected={template.key === selectedKey}
            onSelect={() => onSelect(template.key)}
          />
        ))}
      </div>
      {showErrors && error && <p className="text-xs text-accent-500">{error}</p>}
    </div>
  )
}
