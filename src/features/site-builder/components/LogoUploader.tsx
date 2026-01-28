import { useRef } from 'react'
import type { ChangeEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface LogoUploaderProps {
  value?: string
  onChange: (value: string) => void
  error?: string
  showErrors?: boolean
}

export function LogoUploader({ value, onChange, error, showErrors }: LogoUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const showError = Boolean(showErrors && error)

  const handleFileSelect = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    const objectUrl = URL.createObjectURL(file)
    onChange(objectUrl)
  }

  const handleUrlChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value)
  }

  const handleClear = () => {
    onChange('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Logo</label>
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark flex items-center justify-center overflow-hidden">
          {value ? (
            <img src={value} alt="Logo preview" className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs text-gray-400">No logo</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={handleFileSelect}>
              Upload File
            </Button>
            {value && (
              <Button type="button" variant="ghost" size="sm" onClick={handleClear}>
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>
      <input
        type="text"
        placeholder="Or paste a logo URL"
        value={value ?? ''}
        onChange={handleUrlChange}
        className={cn(
          'w-full rounded-lg border bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-400',
          showError ? 'border-accent-500' : 'border-gray-200 dark:border-primary-300'
        )}
      />
      {showError && <p className="text-xs text-accent-500">{error}</p>}
    </div>
  )
}
