import { Card } from '@/components/ui/Card'
import { useRevealList } from '@/animations/hooks/useRevealList'

interface SiteStatsRowProps {
  total: number
  draft: number
  published: number
}

export function SiteStatsRow({ total, draft, published }: SiteStatsRowProps) {
  const statsRef = useRevealList()

  const stats = [
    { label: 'Total Sites', value: total },
    { label: 'Draft', value: draft },
    { label: 'Published', value: published },
  ]

  return (
    <div ref={statsRef} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-2">{stat.value}</p>
        </Card>
      ))}
    </div>
  )
}
