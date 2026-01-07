import { ToolDashboardShell } from '@/components/dashboard/ToolDashboardShell'
import { Button } from '@/components/ui/Button'

export function HrLeaveDashboard() {
  const kpiCards = [
    { title: 'Active Requests', value: '23', change: '+5 this week', trend: 'up' as const },
    { title: 'Approved Today', value: '8', change: '34% approval rate', trend: 'neutral' as const },
    { title: 'Total Employees', value: '156', change: '+2 new hires', trend: 'up' as const },
  ]

  const quickActions = [
    { label: 'New Leave Request', onClick: () => console.log('New request') },
    { label: 'View Calendar', onClick: () => console.log('View calendar'), variant: 'outline' as const },
    { label: 'Manage Policies', onClick: () => console.log('Manage policies'), variant: 'secondary' as const },
  ]

  const recentItems = [
    { id: '1', title: 'John Smith - Annual Leave', subtitle: '5 days, Dec 30 - Jan 3', status: 'Pending', date: 'Dec 28, 2025' },
    { id: '2', title: 'Sarah Johnson - Sick Leave', subtitle: '2 days, Dec 29-30', status: 'Approved', date: 'Dec 27, 2025' },
    { id: '3', title: 'Mike Davis - Personal Leave', subtitle: '1 day, Dec 31', status: 'Pending', date: 'Dec 26, 2025' },
  ]

  const emptyState = {
    title: 'No leave requests yet',
    description: 'Start managing employee leave requests efficiently with our tracker.',
    action: <Button>Create First Request</Button>,
  }

  return (
    <ToolDashboardShell
      title="HR Leave Tracker"
      subtitle="Manage employee leave requests and track balances"
      kpiCards={kpiCards}
      quickActions={quickActions}
      recentItems={recentItems}
      emptyState={emptyState}
    />
  )
}
