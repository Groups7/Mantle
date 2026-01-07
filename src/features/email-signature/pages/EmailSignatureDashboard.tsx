import { ToolDashboardShell } from '@/components/dashboard/ToolDashboardShell'
import { Button } from '@/components/ui/Button'

export function EmailSignatureDashboard() {
  const kpiCards = [
    { title: 'Templates Created', value: '8', change: '+3 this month', trend: 'up' as const },
    { title: 'Active Signatures', value: '45', change: '85% adoption', trend: 'neutral' as const },
    { title: 'Downloads', value: '156', change: '+28 this week', trend: 'up' as const },
  ]

  const quickActions = [
    { label: 'Create Template', onClick: () => console.log('Create template') },
    { label: 'Browse Gallery', onClick: () => console.log('Browse gallery'), variant: 'outline' as const },
    { label: 'Import Design', onClick: () => console.log('Import design'), variant: 'secondary' as const },
  ]

  const recentItems = [
    { id: '1', title: 'Executive Signature', subtitle: 'Created for C-suite', status: 'Active', date: 'Dec 28, 2025' },
    { id: '2', title: 'Sales Team Signature', subtitle: 'Blue theme variant', status: 'Draft', date: 'Dec 27, 2025' },
    { id: '3', title: 'Marketing Signature', subtitle: 'Creative design', status: 'Active', date: 'Dec 26, 2025' },
  ]

  const emptyState = {
    title: 'No email signatures yet',
    description: 'Create professional email signatures that match your brand identity.',
    action: <Button>Create Your First Signature</Button>,
  }

  return (
    <ToolDashboardShell
      title="Email Signature"
      subtitle="Create and manage professional email signatures"
      kpiCards={kpiCards}
      quickActions={quickActions}
      recentItems={recentItems}
      emptyState={emptyState}
    />
  )
}
