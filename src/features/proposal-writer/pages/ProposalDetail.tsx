import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { proposalsApi, ProposalContent } from '@/features/proposal-writer/api/proposals.api'
import { queryKeys } from '@/services/queryKeys'
import { API_ENDPOINTS } from '@/services/endpoints'

const statusConfig: Record<string, { label: string; variant: 'warning' | 'success' | 'default' }> = {
  DRAFT: { label: 'Draft', variant: 'warning' },
  SENT: { label: 'Sent', variant: 'default' },
  APPROVED: { label: 'Approved', variant: 'success' },
  REJECTED: { label: 'Rejected', variant: 'warning' },
}

function ProposalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-primary-300 pb-2">
        {title}
      </h3>
      {children}
    </div>
  )
}

function ProposalContentView({ content }: { content: ProposalContent }) {
  if (content.error) {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-700">
        {content.error}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Summary */}
      {content.summary && (
        <ProposalSection title="Executive Summary">
          <p className="text-gray-700 dark:text-gray-300">{content.summary.overview}</p>
          {content.summary.objectives && (
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Objectives</h4>
              <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                {content.summary.objectives.map((obj, i) => (
                  <li key={i}>{obj}</li>
                ))}
              </ul>
            </div>
          )}
          {content.summary.valueProposition && (
            <div className="mt-4 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
              <p className="text-primary-700 dark:text-primary-300 font-medium">
                {content.summary.valueProposition}
              </p>
            </div>
          )}
        </ProposalSection>
      )}

      {/* Scope */}
      {content.scope && (
        <ProposalSection title="Project Scope">
          {content.scope.included && content.scope.included.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white">What's Included</h4>
              <div className="grid gap-2">
                {content.scope.included.map((item, i) => (
                  <div key={i} className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="font-medium text-green-800 dark:text-green-300">{item.item}</p>
                    <p className="text-sm text-green-700 dark:text-green-400">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {content.scope.excluded && content.scope.excluded.length > 0 && (
            <div className="mt-4 space-y-2">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white">Not Included</h4>
              <ul className="list-disc list-inside text-gray-600 dark:text-gray-400">
                {content.scope.excluded.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {content.scope.deliverables && content.scope.deliverables.length > 0 && (
            <div className="mt-4 space-y-2">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white">Deliverables</h4>
              <div className="space-y-2">
                {content.scope.deliverables.map((d, i) => (
                  <div key={i} className="flex justify-between items-start p-3 border border-gray-200 dark:border-primary-300 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{d.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{d.description}</p>
                    </div>
                    <span className="text-xs text-primary-600 dark:text-primary-400 bg-primary-100 dark:bg-primary-900/30 px-2 py-1 rounded">
                      {d.timeline}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ProposalSection>
      )}

      {/* Timeline */}
      {content.timeline && (
        <ProposalSection title="Project Timeline">
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            Total Duration: <strong>{content.timeline.totalDuration}</strong>
          </p>
          {content.timeline.phases && (
            <div className="space-y-4">
              {content.timeline.phases.map((phase, i) => (
                <div key={i} className="border-l-4 border-primary-500 pl-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium text-gray-900 dark:text-white">{phase.name}</h4>
                    <span className="text-sm text-gray-500 dark:text-gray-400">{phase.duration}</span>
                  </div>
                  <ul className="mt-2 text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    {phase.tasks?.map((task, j) => (
                      <li key={j}>• {task}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </ProposalSection>
      )}

      {/* Investment */}
      {content.investment && (
        <ProposalSection title="Investment">
          {content.investment.breakdown && (
            <div className="space-y-2">
              {content.investment.breakdown.map((item, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{item.item}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{item.description}</p>
                  </div>
                  <span className="font-semibold text-gray-900 dark:text-white">{item.amount}</span>
                </div>
              ))}
              <div className="flex justify-between items-center p-4 bg-primary-100 dark:bg-primary-900/30 rounded-lg mt-4">
                <span className="text-lg font-semibold text-primary-800 dark:text-primary-200">Total</span>
                <span className="text-xl font-bold text-primary-800 dark:text-primary-200">{content.investment.total}</span>
              </div>
            </div>
          )}
          {content.investment.paymentTerms && (
            <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
              <strong>Payment Terms:</strong> {content.investment.paymentTerms}
            </p>
          )}
        </ProposalSection>
      )}

      {/* Why Us */}
      {content.whyUs && (
        <ProposalSection title={content.whyUs.headline || "Why Choose Us"}>
          <div className="grid gap-4 md:grid-cols-2">
            {content.whyUs.points?.map((point, i) => (
              <div key={i} className="p-4 border border-gray-200 dark:border-primary-300 rounded-lg">
                <h4 className="font-medium text-gray-900 dark:text-white">{point.title}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{point.description}</p>
              </div>
            ))}
          </div>
        </ProposalSection>
      )}

      {/* Next Steps */}
      {content.nextSteps && content.nextSteps.length > 0 && (
        <ProposalSection title="Next Steps">
          <div className="space-y-3">
            {content.nextSteps.map((step, i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold text-sm">
                  {step.step}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{step.action}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </ProposalSection>
      )}

      {/* Terms */}
      {content.terms && (
        <ProposalSection title="Terms & Conditions">
          <div className="grid gap-4 md:grid-cols-2 text-sm">
            <div>
              <p className="text-gray-500 dark:text-gray-400">Proposal Validity</p>
              <p className="text-gray-900 dark:text-white">{content.terms.validity}</p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400">Revisions</p>
              <p className="text-gray-900 dark:text-white">{content.terms.revisions}</p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400">Warranty</p>
              <p className="text-gray-900 dark:text-white">{content.terms.warranty}</p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400">Confidentiality</p>
              <p className="text-gray-900 dark:text-white">{content.terms.confidentiality}</p>
            </div>
          </div>
        </ProposalSection>
      )}
    </div>
  )
}

export function ProposalDetail() {
  const pageRef = usePageEnter()
  const { proposalId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: proposal, isLoading, isError, error } = useQuery({
    queryKey: queryKeys.proposals.detail(proposalId || ''),
    queryFn: () => proposalsApi.getProposal(proposalId || ''),
    enabled: Boolean(proposalId),
  })

  const deleteMutation = useMutation({
    mutationFn: () => proposalsApi.deleteProposal(proposalId || ''),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.proposals.list })
      navigate('/tools/proposal-writer')
    },
  })

  const [isExporting, setIsExporting] = useState(false)

  const handleExportPDF = async () => {
    if (!proposalId) return
    setIsExporting(true)
    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
      const response = await fetch(`${baseUrl}${API_ENDPOINTS.PROPOSALS.PDF(proposalId)}`)
      if (!response.ok) throw new Error('Failed to export PDF')
      
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      
      // Get filename from Content-Disposition header or use default
      const contentDisposition = response.headers.get('Content-Disposition')
      let filename = `proposal-${proposalId}.pdf`
      if (contentDisposition) {
        const match = contentDisposition.match(/filename=(.+)/)
        if (match) filename = match[1]
      }
      
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to export PDF:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const statusMeta = proposal ? statusConfig[proposal.status] || statusConfig.DRAFT : statusConfig.DRAFT

  if (isLoading) {
    return (
      <div ref={pageRef} className="space-y-6">
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <p className="text-gray-500">Loading proposal...</p>
        </Card>
      </div>
    )
  }

  if (isError || !proposal) {
    return (
      <div ref={pageRef} className="space-y-6">
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <p className="text-red-500">
            {error instanceof Error ? error.message : 'Failed to load proposal'}
          </p>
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
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{proposal.title}</h1>
          <div className="flex items-center gap-3">
            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
            {proposal.clientName && (
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Client: {proposal.clientName}
              </span>
            )}
            {proposal.value && (
              <span className="text-sm font-medium text-green-600 dark:text-green-400">
                {proposal.value}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={() => navigate('/tools/proposal-writer')}>
            Back
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => deleteMutation.mutate()}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
          <Button 
            type="button" 
            variant="secondary"
            onClick={() => navigate(`/tools/proposal-writer/${proposalId}/edit`)}
          >
            Edit Proposal
          </Button>
          <Button 
            type="button" 
            onClick={handleExportPDF}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export PDF'}
          </Button>
        </div>
      </div>

      <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
        {proposal.content ? (
          <ProposalContentView content={proposal.content} />
        ) : (
          <p className="text-gray-500 dark:text-gray-400">No content generated for this proposal.</p>
        )}
      </Card>
    </div>
  )
}
