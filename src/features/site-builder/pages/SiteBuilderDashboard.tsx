import { ToolDashboardShell } from '@/components/dashboard/ToolDashboardShell'
import { Button } from '@/components/ui/Button'

export function SiteBuilderDashboard() {
  const kpiCards = [
    { title: 'Total Sites', value: '12', change: '+2 this month', trend: 'up' as const },
    { title: 'Published Sites', value: '8', change: '66% active', trend: 'neutral' as const },
    { title: 'Templates Used', value: '5', change: '+1 new', trend: 'up' as const },
  ]

  const quickActions = [
    { label: 'Create New Site', onClick: () => console.log('Create site') },
    { label: 'Browse Templates', onClick: () => console.log('Browse templates'), variant: 'outline' as const },
    { label: 'Import Site', onClick: () => console.log('Import site'), variant: 'secondary' as const },
  ]

  const recentItems = [
    { id: '1', title: 'Company Portfolio', subtitle: 'Published 2 days ago', status: 'Live', date: 'Dec 28, 2025' },
    { id: '2', title: 'Product Landing Page', subtitle: 'Draft saved', status: 'Draft', date: 'Dec 27, 2025' },
    { id: '3', title: 'Restaurant Menu', subtitle: 'Published 1 week ago', status: 'Live', date: 'Dec 21, 2025' },
  ]

  const emptyState = {
    title: 'No sites created yet',
    description: 'Start building your first one-page website by clicking the button above.',
    action: <Button>Create Your First Site</Button>,
  }

  return (
    <ToolDashboardShell
      title="One Page Site Builder"
      subtitle="Create beautiful, responsive one-page websites with our intuitive drag-and-drop builder"
      kpiCards={kpiCards}
      quickActions={quickActions}
      recentItems={recentItems}
      emptyState={emptyState}
    />
  )
}
