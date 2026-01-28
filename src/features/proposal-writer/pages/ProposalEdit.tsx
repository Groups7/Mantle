import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { proposalsApi, Proposal, ProposalContent } from '@/features/proposal-writer/api/proposals.api'
import { queryKeys } from '@/services/queryKeys'

const fieldClass =
  'w-full rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-400'

const STATUS_OPTIONS = ['DRAFT', 'SENT', 'APPROVED', 'REJECTED']

function EditableSection({ 
  title, 
  children 
}: { 
  title: string
  children: React.ReactNode 
}) {
  return (
    <div className="space-y-4 border border-gray-200 dark:border-primary-300 rounded-lg p-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
      {children}
    </div>
  )
}

export function ProposalEdit() {
  const pageRef = usePageEnter()
  const { proposalId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: proposal, isLoading } = useQuery({
    queryKey: queryKeys.proposals.detail(proposalId || ''),
    queryFn: () => proposalsApi.getProposal(proposalId || ''),
    enabled: Boolean(proposalId),
  })

  const [formData, setFormData] = useState<Partial<Proposal>>({})
  const [content, setContent] = useState<ProposalContent | null>(null)

  useEffect(() => {
    if (proposal) {
      setFormData({
        title: proposal.title,
        clientName: proposal.clientName,
        clientEmail: proposal.clientEmail,
        status: proposal.status,
        value: proposal.value,
      })
      setContent(proposal.content)
    }
  }, [proposal])

  const updateMutation = useMutation({
    mutationFn: (data: Partial<Proposal>) => proposalsApi.updateProposal(proposalId || '', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.proposals.detail(proposalId || '') })
      queryClient.invalidateQueries({ queryKey: queryKeys.proposals.list })
      navigate(`/tools/proposal-writer/${proposalId}`)
    },
  })

  const handleSave = () => {
    updateMutation.mutate({
      ...formData,
      content: content || undefined,
    })
  }

  const updateContent = <K extends keyof ProposalContent>(
    section: K, 
    value: ProposalContent[K]
  ) => {
    if (content) {
      setContent({ ...content, [section]: value })
    }
  }

  const updateSummary = (field: keyof ProposalContent['summary'], value: string | string[]) => {
    if (content?.summary) {
      setContent({
        ...content,
        summary: { ...content.summary, [field]: value },
      })
    }
  }

  const updateInvestment = (field: keyof ProposalContent['investment'], value: any) => {
    if (content?.investment) {
      setContent({
        ...content,
        investment: { ...content.investment, [field]: value },
      })
    }
  }

  const updateTerms = (field: keyof ProposalContent['terms'], value: string) => {
    if (content?.terms) {
      setContent({
        ...content,
        terms: { ...content.terms, [field]: value },
      })
    }
  }

  if (isLoading) {
    return (
      <div ref={pageRef} className="space-y-6">
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <p className="text-gray-500">Loading proposal...</p>
        </Card>
      </div>
    )
  }

  if (!proposal) {
    return (
      <div ref={pageRef} className="space-y-6">
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <p className="text-red-500">Proposal not found</p>
          <Button type="button" className="mt-4" onClick={() => navigate('/tools/proposal-writer')}>
            Back to Proposals
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Proposal</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Modify the proposal content and details
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={() => navigate(`/tools/proposal-writer/${proposalId}`)}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {updateMutation.isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Failed to save changes. Please try again.
        </div>
      )}

      <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
        <div className="space-y-6">
          {/* Basic Info */}
          <EditableSection title="Basic Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Title</label>
                <input
                  type="text"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Status</label>
                <select
                  value={formData.status || 'DRAFT'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className={fieldClass}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Client Name</label>
                <input
                  type="text"
                  value={formData.clientName || ''}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Client Email</label>
                <input
                  type="email"
                  value={formData.clientEmail || ''}
                  onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Value</label>
                <input
                  type="text"
                  value={formData.value || ''}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  placeholder="e.g. $10,000"
                  className={fieldClass}
                />
              </div>
            </div>
          </EditableSection>

          {/* Summary */}
          {content?.summary && (
            <EditableSection title="Executive Summary">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Overview</label>
                  <textarea
                    value={content.summary.overview || ''}
                    onChange={(e) => updateSummary('overview', e.target.value)}
                    rows={3}
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Objectives (one per line)
                  </label>
                  <textarea
                    value={content.summary.objectives?.join('\n') || ''}
                    onChange={(e) => updateSummary('objectives', e.target.value.split('\n').filter(Boolean))}
                    rows={3}
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Value Proposition
                  </label>
                  <textarea
                    value={content.summary.valueProposition || ''}
                    onChange={(e) => updateSummary('valueProposition', e.target.value)}
                    rows={2}
                    className={fieldClass}
                  />
                </div>
              </div>
            </EditableSection>
          )}

          {/* Investment */}
          {content?.investment && (
            <EditableSection title="Investment">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Total</label>
                  <input
                    type="text"
                    value={content.investment.total || ''}
                    onChange={(e) => updateInvestment('total', e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Payment Terms</label>
                  <input
                    type="text"
                    value={content.investment.paymentTerms || ''}
                    onChange={(e) => updateInvestment('paymentTerms', e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Cost Breakdown
                  </label>
                  {content.investment.breakdown?.map((item, i) => (
                    <div key={i} className="flex gap-2 items-start p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={item.item}
                          onChange={(e) => {
                            const newBreakdown = [...(content.investment.breakdown || [])]
                            newBreakdown[i] = { ...item, item: e.target.value }
                            updateInvestment('breakdown', newBreakdown)
                          }}
                          placeholder="Item name"
                          className={fieldClass}
                        />
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => {
                            const newBreakdown = [...(content.investment.breakdown || [])]
                            newBreakdown[i] = { ...item, description: e.target.value }
                            updateInvestment('breakdown', newBreakdown)
                          }}
                          placeholder="Description"
                          className={fieldClass}
                        />
                      </div>
                      <input
                        type="text"
                        value={item.amount}
                        onChange={(e) => {
                          const newBreakdown = [...(content.investment.breakdown || [])]
                          newBreakdown[i] = { ...item, amount: e.target.value }
                          updateInvestment('breakdown', newBreakdown)
                        }}
                        placeholder="Amount"
                        className={`${fieldClass} w-32`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          const newBreakdown = content.investment.breakdown?.filter((_, idx) => idx !== i)
                          updateInvestment('breakdown', newBreakdown)
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      const newBreakdown = [...(content.investment.breakdown || []), { item: '', description: '', amount: '' }]
                      updateInvestment('breakdown', newBreakdown)
                    }}
                  >
                    Add Cost Item
                  </Button>
                </div>
              </div>
            </EditableSection>
          )}

          {/* Terms */}
          {content?.terms && (
            <EditableSection title="Terms & Conditions">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Validity</label>
                  <input
                    type="text"
                    value={content.terms.validity || ''}
                    onChange={(e) => updateTerms('validity', e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Revisions</label>
                  <input
                    type="text"
                    value={content.terms.revisions || ''}
                    onChange={(e) => updateTerms('revisions', e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Warranty</label>
                  <input
                    type="text"
                    value={content.terms.warranty || ''}
                    onChange={(e) => updateTerms('warranty', e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Confidentiality</label>
                  <input
                    type="text"
                    value={content.terms.confidentiality || ''}
                    onChange={(e) => updateTerms('confidentiality', e.target.value)}
                    className={fieldClass}
                  />
                </div>
              </div>
            </EditableSection>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-primary-300">
            <Button type="button" variant="secondary" onClick={() => navigate(`/tools/proposal-writer/${proposalId}`)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSave} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
