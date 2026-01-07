import { ToolDashboardShell } from '@/components/dashboard/ToolDashboardShell'
import { Button } from '@/components/ui/Button'

export function ProposalWriterDashboard() {
  const kpiCards = [
    { title: 'Proposals Created', value: '47', change: '+12 this month', trend: 'up' as const },
    { title: 'Success Rate', value: '78%', change: '+5% from last month', trend: 'up' as const },
    { title: 'Avg. Generation Time', value: '2.3m', change: '-0.4m faster', trend: 'up' as const },
  ]

  const quickActions = [
    { label: 'Generate Proposal', onClick: () => console.log('Generate proposal') },
    { label: 'View Templates', onClick: () => console.log('View templates'), variant: 'outline' as const },
    { label: 'Export All', onClick: () => console.log('Export all'), variant: 'secondary' as const },
  ]

  const recentItems = [
    { id: '1', title: 'Software Development Proposal', subtitle: 'Client: TechCorp Inc.', status: 'Sent', date: 'Dec 28, 2025' },
    { id: '2', title: 'Marketing Campaign Proposal', subtitle: 'Client: BrandBoost Ltd.', status: 'Draft', date: 'Dec 27, 2025' },
    { id: '3', title: 'Consulting Services Proposal', subtitle: 'Client: Global Solutions', status: 'Approved', date: 'Dec 26, 2025' },
  ]

  const emptyState = {
    title: 'No proposals created yet',
    description: 'Generate your first professional proposal using AI-powered content creation.',
    action: <Button>Generate Your First Proposal</Button>,
  }

  return (
    <ToolDashboardShell
      title="AI Proposal Writer"
      subtitle="Generate compelling, professional proposals with AI assistance"
      kpiCards={kpiCards}
      quickActions={quickActions}
      recentItems={recentItems}
      emptyState={emptyState}
    />
  )
}
