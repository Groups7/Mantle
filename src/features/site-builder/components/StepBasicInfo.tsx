import { SiteGoal } from '@/types/domain'
import { cn } from '@/lib/utils'

interface StepBasicInfoProps {
  values: {
    name: string
    goal: SiteGoal
    description: string
  }
  onChange: (field: 'name' | 'goal' | 'description', value: string) => void
  errors?: Partial<Record<'name' | 'goal' | 'description', string>>
  showErrors?: boolean
}

const GOAL_OPTIONS: Array<{ value: SiteGoal; label: string }> = [
  { value: 'LEAD_GEN', label: 'Lead Generation' },
  { value: 'BOOKING', label: 'Appointment Booking' },
  { value: 'WHATSAPP', label: 'WhatsApp Inquiries' },
  { value: 'CALL', label: 'Phone Calls' },
  { value: 'INFO', label: 'Information' },
]

const fieldClass =
  'w-full rounded-lg border bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-400'

export function StepBasicInfo({ values, onChange, errors, showErrors }: StepBasicInfoProps) {
  const showError = (field: keyof StepBasicInfoProps['values']) =>
    Boolean(showErrors && errors?.[field])

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Site Name</label>
        <input
          type="text"
          value={values.name}
          onChange={(event) => onChange('name', event.target.value)}
          placeholder="e.g. Northwind Studio"
          className={cn(fieldClass, showError('name') ? 'border-accent-500' : 'border-gray-200 dark:border-primary-300')}
        />
        {showError('name') && <p className="text-xs text-accent-500">{errors?.name}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Goal</label>
        <select
          value={values.goal}
          onChange={(event) => onChange('goal', event.target.value)}
          className={cn(fieldClass, showError('goal') ? 'border-accent-500' : 'border-gray-200 dark:border-primary-300')}
        >
          {GOAL_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {showError('goal') && <p className="text-xs text-accent-500">{errors?.goal}</p>}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
          Describe Your Website
        </label>
        <textarea
          value={values.description}
          onChange={(event) => onChange('description', event.target.value)}
          placeholder="e.g. A modern photography studio website showcasing wedding and portrait photography services, with a booking form and gallery of recent work..."
          rows={4}
          className={cn(fieldClass, showError('description') ? 'border-accent-500' : 'border-gray-200 dark:border-primary-300')}
        />
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Describe what type of website you need. The AI will generate content based on this description.
        </p>
        {showError('description') && <p className="text-xs text-accent-500">{errors?.description}</p>}
      </div>
    </div>
  )
}
