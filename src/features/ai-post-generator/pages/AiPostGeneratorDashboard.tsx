import { ToolDashboardShell } from '@/components/dashboard/ToolDashboardShell'
import { Button } from '@/components/ui/Button'

export function AiPostGeneratorDashboard() {
  const kpiCards = [
    { title: 'Posts Generated', value: '89', change: '+15 this month', trend: 'up' as const },
    { title: 'Engagement Rate', value: '6.2%', change: '+1.8% increase', trend: 'up' as const },
    { title: 'Generation Time', value: '1.2m', change: 'Avg. per post', trend: 'neutral' as const },
  ]

  const quickActions = [
    { label: 'Generate Post', onClick: () => console.log('Generate post') },
    { label: 'View History', onClick: () => console.log('View history'), variant: 'outline' as const },
    { label: 'Customize Style', onClick: () => console.log('Customize style'), variant: 'secondary' as const },
  ]

  const recentItems = [
    { id: '1', title: 'Product Launch Post', subtitle: 'LinkedIn, Twitter', status: 'Published', date: 'Dec 28, 2025' },
    { id: '2', title: 'Industry Insights Post', subtitle: 'Facebook, Instagram', status: 'Draft', date: 'Dec 27, 2025' },
    { id: '3', title: 'Customer Success Story', subtitle: 'LinkedIn, Twitter', status: 'Scheduled', date: 'Dec 26, 2025' },
  ]

  const emptyState = {
    title: 'No posts generated yet',
    description: 'Start creating engaging social media content with AI assistance.',
    action: <Button>Generate Your First Post</Button>,
  }

  return (
    <ToolDashboardShell
      title="AI Post Generator"
      subtitle="Generate engaging social media posts using AI technology"
      kpiCards={kpiCards}
      quickActions={quickActions}
      recentItems={recentItems}
      emptyState={emptyState}
    />
  )
}
