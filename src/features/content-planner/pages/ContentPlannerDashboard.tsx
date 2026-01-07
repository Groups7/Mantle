import { ToolDashboardShell } from '@/components/dashboard/ToolDashboardShell'
import { Button } from '@/components/ui/Button'

export function ContentPlannerDashboard() {
  const kpiCards = [
    { title: 'Posts Planned', value: '156', change: '+23 this month', trend: 'up' as const },
    { title: 'Scheduled Posts', value: '42', change: '27% scheduled', trend: 'neutral' as const },
    { title: 'Engagement Rate', value: '4.2%', change: '+0.8% increase', trend: 'up' as const },
  ]

  const quickActions = [
    { label: 'Plan New Content', onClick: () => console.log('Plan content') },
    { label: 'View Calendar', onClick: () => console.log('View calendar'), variant: 'outline' as const },
    { label: 'Generate Ideas', onClick: () => console.log('Generate ideas'), variant: 'secondary' as const },
  ]

  const recentItems = [
    { id: '1', title: 'Q1 Marketing Strategy', subtitle: 'Scheduled for Jan 5', status: 'Scheduled', date: 'Dec 28, 2025' },
    { id: '2', title: 'Product Launch Announcement', subtitle: 'Draft in progress', status: 'Draft', date: 'Dec 27, 2025' },
    { id: '3', title: 'Customer Success Story', subtitle: 'Published Dec 20', status: 'Published', date: 'Dec 20, 2025' },
  ]

  const emptyState = {
    title: 'No content planned yet',
    description: 'Start planning your content calendar to stay organized and consistent.',
    action: <Button>Plan Your First Content</Button>,
  }

  return (
    <ToolDashboardShell
      title="Calendar Content Planner"
      subtitle="Organize and schedule your content across all platforms"
      kpiCards={kpiCards}
      quickActions={quickActions}
      recentItems={recentItems}
      emptyState={emptyState}
    />
  )
}
