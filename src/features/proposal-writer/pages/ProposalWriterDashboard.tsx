import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { proposalsApi, Proposal } from '@/features/proposal-writer/api/proposals.api'
import { queryKeys } from '@/services/queryKeys'

const statusConfig: Record<string, { label: string; variant: 'warning' | 'success' | 'default' }> = {
  DRAFT: { label: 'Draft', variant: 'warning' },
  SENT: { label: 'Sent', variant: 'default' },
  APPROVED: { label: 'Approved', variant: 'success' },
  REJECTED: { label: 'Rejected', variant: 'warning' },
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function ProposalWriterDashboard() {
  const pageRef = usePageEnter()
  const navigate = useNavigate()

  const { data: proposals = [], isLoading, isError } = useQuery({
    queryKey: queryKeys.proposals.list,
    queryFn: proposalsApi.getProposals,
  })

  const totalProposals = proposals.length
  const approvedCount = proposals.filter((p) => p.status === 'APPROVED').length
  const successRate = totalProposals > 0 ? Math.round((approvedCount / totalProposals) * 100) : 0

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Proposal Writer</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Generate compelling, professional proposals with AI assistance
          </p>
        </div>
        <Button type="button" onClick={() => navigate('/tools/proposal-writer/new')}>
          Generate New Proposal
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Proposals</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalProposals}</p>
          </div>
        </Card>
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">Approved</p>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">{approvedCount}</p>
          </div>
        </Card>
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">Success Rate</p>
            <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">{successRate}%</p>
          </div>
        </Card>
      </div>

      {/* Proposals List */}
      <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Proposals</h3>
          
          {isLoading && (
            <p className="text-gray-500 dark:text-gray-400">Loading proposals...</p>
          )}

          {isError && (
            <p className="text-red-500">Failed to load proposals. Please try again.</p>
          )}

          {!isLoading && !isError && proposals.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 mb-4">No proposals created yet</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">
                Generate your first professional proposal using AI-powered content creation.
              </p>
              <Button type="button" onClick={() => navigate('/tools/proposal-writer/new')}>
                Generate Your First Proposal
              </Button>
            </div>
          )}

          {!isLoading && proposals.length > 0 && (
            <div className="space-y-3">
              {proposals.map((proposal) => {
                const statusMeta = statusConfig[proposal.status] || statusConfig.DRAFT
                return (
                  <div
                    key={proposal.id}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-primary-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors"
                    onClick={() => navigate(`/tools/proposal-writer/${proposal.id}`)}
                  >
                    <div className="space-y-1">
                      <p className="font-medium text-gray-900 dark:text-white">{proposal.title}</p>
                      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                        {proposal.clientName && <span>Client: {proposal.clientName}</span>}
                        {proposal.projectType && <span>• {proposal.projectType}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {proposal.value && (
                        <span className="text-sm font-medium text-green-600 dark:text-green-400">
                          {proposal.value}
                        </span>
                      )}
                      <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                      <span className="text-xs text-gray-400">{formatDate(proposal.createdAt)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
