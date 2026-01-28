interface WizardStepHeaderProps {
  step: number
  totalSteps: number
  title: string
  description?: string
}

export function WizardStepHeader({ step, totalSteps, title, description }: WizardStepHeaderProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-primary-600 dark:text-primary-200">
        Step {step} of {totalSteps}
      </p>
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">{title}</h2>
      {description && <p className="text-sm text-gray-600 dark:text-gray-300">{description}</p>}
    </div>
  )
}
