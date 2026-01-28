import { ChangeEvent } from 'react'
import { cn } from '@/lib/utils'

interface ColorPickerFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  helperText?: string
  error?: string
  showErrors?: boolean
}

const HEX_COLOR_REGEX = /^#([0-9a-fA-F]{6})$/

const normalizeHex = (value: string) => {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return trimmed.startsWith('#') ? trimmed : `#${trimmed}`
}

const getSafeColorValue = (value: string) => {
  return HEX_COLOR_REGEX.test(value) ? value : '#000000'
}

export function ColorPickerField({
  label,
  value,
  onChange,
  helperText,
  error,
  showErrors,
}: ColorPickerFieldProps) {
  const showError = Boolean(showErrors && error)

  const handleTextChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(normalizeHex(event.target.value))
  }

  const handleColorChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value)
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-200">{label}</label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={getSafeColorValue(value)}
          onChange={handleColorChange}
          className="h-10 w-10 rounded-lg border border-gray-200 dark:border-primary-300 bg-white"
        />
        <input
          type="text"
          value={value}
          onChange={handleTextChange}
          placeholder="#2563eb"
          className={cn(
            'flex-1 rounded-lg border bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-400',
            showError ? 'border-accent-500' : 'border-gray-200 dark:border-primary-300'
          )}
        />
      </div>
      {helperText && !showError && (
        <p className="text-xs text-gray-500 dark:text-gray-400">{helperText}</p>
      )}
      {showError && <p className="text-xs text-accent-500">{error}</p>}
    </div>
  )
}
