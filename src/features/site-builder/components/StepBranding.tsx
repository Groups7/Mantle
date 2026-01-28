import { ColorPickerField } from './ColorPickerField'
import { LogoUploader } from './LogoUploader'
import { cn } from '@/lib/utils'

interface StepBrandingProps {
  values: {
    logoUrl: string
    primaryColor: string
    secondaryColor: string
    fontFamily: string
  }
  onChange: (field: 'logoUrl' | 'primaryColor' | 'secondaryColor' | 'fontFamily', value: string) => void
  errors?: Partial<Record<'logoUrl' | 'primaryColor' | 'secondaryColor' | 'fontFamily', string>>
  showErrors?: boolean
}

const FONT_OPTIONS = ['Open Sans', 'Inter', 'Poppins', 'Roboto', 'Lato']

const fieldClass =
  'w-full rounded-lg border bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-400'

export function StepBranding({ values, onChange, errors, showErrors }: StepBrandingProps) {
  const showError = (field: keyof StepBrandingProps['values']) =>
    Boolean(showErrors && errors?.[field])

  return (
    <div className="space-y-6">
      <LogoUploader
        value={values.logoUrl}
        onChange={(value) => onChange('logoUrl', value)}
        error={errors?.logoUrl}
        showErrors={showErrors}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ColorPickerField
          label="Primary Color"
          value={values.primaryColor}
          onChange={(value) => onChange('primaryColor', value)}
          error={errors?.primaryColor}
          showErrors={showErrors}
        />
        <ColorPickerField
          label="Secondary Color"
          value={values.secondaryColor}
          onChange={(value) => onChange('secondaryColor', value)}
          error={errors?.secondaryColor}
          showErrors={showErrors}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Font Family</label>
        <select
          value={values.fontFamily}
          onChange={(event) => onChange('fontFamily', event.target.value)}
          className={cn(fieldClass, showError('fontFamily') ? 'border-accent-500' : 'border-gray-200 dark:border-primary-300')}
        >
          {FONT_OPTIONS.map((font) => (
            <option key={font} value={font}>
              {font}
            </option>
          ))}
        </select>
        {showError('fontFamily') && <p className="text-xs text-accent-500">{errors?.fontFamily}</p>}
      </div>
    </div>
  )
}
