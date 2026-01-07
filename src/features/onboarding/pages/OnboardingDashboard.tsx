import { ToolDashboardShell } from '@/components/dashboard/ToolDashboardShell'
import { Button } from '@/components/ui/Button'

export function OnboardingDashboard() {
  const kpiCards = [
    { title: 'Active Checklists', value: '15', change: '+4 this month', trend: 'up' as const },
    { title: 'Completion Rate', value: '87%', change: '+12% improvement', trend: 'up' as const },
    { title: 'Avg. Onboarding Time', value: '14 days', change: '-2 days faster', trend: 'up' as const },
  ]

  const quickActions = [
    { label: 'Create Checklist', onClick: () => console.log('Create checklist') },
    { label: 'Assign to Employee', onClick: () => console.log('Assign checklist'), variant: 'outline' as const },
    { label: 'View Templates', onClick: () => console.log('View templates'), variant: 'secondary' as const },
  ]

  const recentItems = [
    { id: '1', title: 'John Smith Onboarding', subtitle: 'Software Developer', status: '75% Complete', date: 'Dec 28, 2025' },
    { id: '2', title: 'Sarah Johnson Onboarding', subtitle: 'Marketing Manager', status: 'In Progress', date: 'Dec 27, 2025' },
    { id: '3', title: 'Mike Davis Onboarding', subtitle: 'Sales Representative', status: '90% Complete', date: 'Dec 26, 2025' },
  ]

  const emptyState = {
    title: 'No onboarding checklists yet',
    description: 'Create structured onboarding experiences for your new employees.',
    action: <Button>Create Your First Checklist</Button>,
  }

  return (
    <ToolDashboardShell
      title="Onboarding Checklist"
      subtitle="Streamline employee onboarding with customizable checklists"
      kpiCards={kpiCards}
      quickActions={quickActions}
      recentItems={recentItems}
      emptyState={emptyState}
    />
  )
}
