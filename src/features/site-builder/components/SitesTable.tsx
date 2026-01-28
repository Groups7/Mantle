import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/utils'
import type { Site, SiteStatus } from '@/types/domain'

interface SitesTableProps {
  sites: Site[]
  isLoading?: boolean
  onDelete?: (siteId: string) => void
  deletingId?: string | null
}

const statusVariantMap: Record<SiteStatus, { label: string; variant: 'warning' | 'success' }> = {
  DRAFT: { label: 'Draft', variant: 'warning' },
  PUBLISHED: { label: 'Published', variant: 'success' },
}

const normalizeStatus = (status: string): SiteStatus | 'UNKNOWN' => {
  const normalized = status.toUpperCase()
  if (normalized === 'DRAFT') return 'DRAFT'
  if (normalized === 'PUBLISHED' || normalized === 'LIVE') return 'PUBLISHED'
  return 'UNKNOWN'
}

const formatDate = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString()
}

export function SitesTable({ sites, isLoading, onDelete, deletingId }: SitesTableProps) {
  const navigate = useNavigate()

  return (
    <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300 p-0 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-primary-300">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Sites</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 dark:bg-cyber-black text-gray-600 dark:text-gray-300">
            <tr>
              <th className="text-left px-6 py-3 font-medium">Name</th>
              <th className="text-left px-6 py-3 font-medium">Status</th>
              <th className="text-left px-6 py-3 font-medium">Updated</th>
              <th className="text-right px-6 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              Array.from({ length: 3 }).map((_, index) => (
                <tr key={`skeleton-${index}`} className="border-b border-gray-200 dark:border-primary-300">
                  <td className="px-6 py-4">
                    <div className="h-4 w-40 bg-gray-200 dark:bg-cyber-dark rounded animate-pulse" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-cyber-dark rounded animate-pulse" />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-4 w-24 bg-gray-200 dark:bg-cyber-dark rounded animate-pulse" />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="h-8 w-32 bg-gray-200 dark:bg-cyber-dark rounded animate-pulse ml-auto" />
                  </td>
                </tr>
              ))}

            {!isLoading && sites.length === 0 && (
              <tr>
                <td className="px-6 py-6 text-center text-gray-500 dark:text-gray-400" colSpan={4}>
                  No sites available.
                </td>
              </tr>
            )}

            {!isLoading &&
              sites.map((site) => {
                const normalizedStatus = normalizeStatus(site.status)
                const statusConfig =
                  normalizedStatus === 'UNKNOWN'
                    ? { label: site.status, variant: 'default' as const }
                    : statusVariantMap[normalizedStatus]
                return (
                  <tr
                    key={site.id}
                    className={cn(
                      'border-b border-gray-200 dark:border-primary-300',
                      'last:border-b-0'
                    )}
                  >
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{site.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{site.slug}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                      {formatDate(site.updatedAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/tools/site-builder/${site.id}/builder`)}
                        >
                          Open Builder
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => navigate(`/tools/site-builder/${site.id}/preview`)}
                        >
                          Preview
                        </Button>
                        {onDelete && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={deletingId === site.id}
                            onClick={() => onDelete(site.id)}
                          >
                            {deletingId === site.id ? 'Deleting...' : 'Delete'}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
