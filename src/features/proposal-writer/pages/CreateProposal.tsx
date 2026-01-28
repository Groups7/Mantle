import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { proposalsApi, ProposalGenerateRequest } from '@/features/proposal-writer/api/proposals.api'
import { queryKeys } from '@/services/queryKeys'

const PROJECT_TYPES = [
  'Web Development',
  'Mobile App Development',
  'UI/UX Design',
  'Digital Marketing',
  'SEO Services',
  'Brand Identity',
  'Consulting',
  'Software Development',
  'E-commerce Solution',
  'Content Creation',
  'Other',
]

const BUDGET_RANGES = [
  '$1,000 - $5,000',
  '$5,000 - $10,000',
  '$10,000 - $25,000',
  '$25,000 - $50,000',
  '$50,000 - $100,000',
  '$100,000+',
  'To be discussed',
]

const TIMELINES = [
  '1-2 weeks',
  '2-4 weeks',
  '1-2 months',
  '2-3 months',
  '3-6 months',
  '6+ months',
  'Flexible',
]

const fieldClass =
  'w-full rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-400'

export function CreateProposal() {
  const pageRef = usePageEnter()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState<ProposalGenerateRequest>({
    clientName: '',
    clientEmail: '',
    projectType: '',
    projectDescription: '',
    budgetRange: '',
    timeline: '',
    tone: 'professional',
    includeTerms: true,
  })

  const mutation = useMutation({
    mutationFn: proposalsApi.generateProposal,
    onSuccess: (proposal) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.proposals.list })
      navigate(`/tools/proposal-writer/${proposal.id}`)
    },
  })

  const handleChange = (field: keyof ProposalGenerateRequest, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.clientName || !formData.projectType || !formData.projectDescription) {
      return
    }
    mutation.mutate(formData)
  }

  const isValid = formData.clientName && formData.projectType && formData.projectDescription

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Generate New Proposal</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Fill in the details and let AI create a professional proposal for you.
          </p>
        </div>
        <Button type="button" variant="ghost" onClick={() => navigate('/tools/proposal-writer')}>
          Cancel
        </Button>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Client Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Client Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.clientName}
                  onChange={(e) => handleChange('clientName', e.target.value)}
                  placeholder="e.g. Acme Corporation"
                  className={fieldClass}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Client Email
                </label>
                <input
                  type="email"
                  value={formData.clientEmail}
                  onChange={(e) => handleChange('clientEmail', e.target.value)}
                  placeholder="client@example.com"
                  className={fieldClass}
                />
              </div>
            </div>

            <hr className="border-gray-200 dark:border-primary-300" />

            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Project Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Project Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.projectType}
                  onChange={(e) => handleChange('projectType', e.target.value)}
                  className={fieldClass}
                  required
                >
                  <option value="">Select project type...</option>
                  {PROJECT_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Budget Range
                </label>
                <select
                  value={formData.budgetRange}
                  onChange={(e) => handleChange('budgetRange', e.target.value)}
                  className={fieldClass}
                >
                  <option value="">Select budget range...</option>
                  {BUDGET_RANGES.map((range) => (
                    <option key={range} value={range}>{range}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                Project Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.projectDescription}
                onChange={(e) => handleChange('projectDescription', e.target.value)}
                placeholder="Describe the project requirements, goals, and any specific features needed..."
                rows={5}
                className={fieldClass}
                required
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                The more details you provide, the better the AI can tailor the proposal.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Timeline
                </label>
                <select
                  value={formData.timeline}
                  onChange={(e) => handleChange('timeline', e.target.value)}
                  className={fieldClass}
                >
                  <option value="">Select timeline...</option>
                  {TIMELINES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Tone
                </label>
                <select
                  value={formData.tone}
                  onChange={(e) => handleChange('tone', e.target.value)}
                  className={fieldClass}
                >
                  <option value="professional">Professional</option>
                  <option value="friendly">Friendly</option>
                  <option value="formal">Formal</option>
                  <option value="casual">Casual</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="includeTerms"
                checked={formData.includeTerms}
                onChange={(e) => handleChange('includeTerms', e.target.checked)}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <label htmlFor="includeTerms" className="text-sm text-gray-700 dark:text-gray-200">
                Include terms and conditions section
              </label>
            </div>

            {mutation.isError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {mutation.error instanceof Error ? mutation.error.message : 'Failed to generate proposal'}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => navigate('/tools/proposal-writer')}>
                Cancel
              </Button>
              <Button type="submit" disabled={!isValid || mutation.isPending}>
                {mutation.isPending ? 'Generating...' : 'Generate Proposal'}
              </Button>
            </div>
          </div>
        </Card>
      </form>
    </div>
  )
}
