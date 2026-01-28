import { ReactNode } from 'react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { useRevealList } from '@/animations/hooks/useRevealList'

interface KpiCard {
  title: string
  value: string
  change?: string
  trend?: 'up' | 'down' | 'neutral'
}

interface QuickAction {
  label: string
  onClick: () => void
  variant?: 'primary' | 'secondary' | 'outline'
}

interface RecentItem {
  id: string
  title: string
  subtitle?: string
  status?: string
  date?: string
}

interface ToolDashboardShellProps {
  title: string
  subtitle?: string
  kpiCards: KpiCard[]
  quickActions: QuickAction[]
  recentItems: RecentItem[]
  emptyState?: {
    icon?: ReactNode
    title: string
    description?: string
    action?: ReactNode
  }
}

export function ToolDashboardShell({
  title,
  subtitle,
  kpiCards,
  quickActions,
  recentItems,
  emptyState,
}: ToolDashboardShellProps) {
  const pageRef = usePageEnter()
  const kpiRef = useRevealList()

  const getTrendColor = (trend?: string) => {
    switch (trend) {
      case 'up':
        return 'text-green-600'
      case 'down':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <div ref={pageRef} className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{title}</h1>
        {subtitle && <p className="text-gray-600 dark:text-gray-300 mt-2">{subtitle}</p>}
      </div>

      {/* KPI Cards */}
      <div ref={kpiRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {kpiCards.map((kpi, index) => (
          <Card key={index} className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{kpi.title}</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{kpi.value}</p>
              {kpi.change && (
                <p className={`text-sm mt-1 ${getTrendColor(kpi.trend)}`}>
                  {kpi.change}
                </p>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      {quickActions.length > 0 && (
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                onClick={action.onClick}
                variant={action.variant || 'primary'}
              >
                {action.label}
              </Button>
            ))}
          </div>
        </Card>
      )}

      {/* Recent Items */}
      <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Recent</h2>
        {recentItems.length > 0 ? (
          <div className="space-y-4">
            {recentItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-primary-300 last:border-b-0">
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">{item.title}</p>
                  {item.subtitle && (
                    <p className="text-sm text-gray-600 dark:text-gray-300">{item.subtitle}</p>
                  )}
                </div>
                <div className="flex items-center space-x-3">
                  {item.status && (
                    <span className="text-sm text-gray-500 dark:text-gray-400">{item.status}</span>
                  )}
                  {item.date && (
                    <span className="text-sm text-gray-500 dark:text-gray-400">{item.date}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          emptyState && <EmptyState {...emptyState} />
        )}
      </Card>
    </div>
  )
}
