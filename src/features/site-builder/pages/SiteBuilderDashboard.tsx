import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { RefObject } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { useHoverLift } from '@/animations/hooks/useHoverLift'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { siteBuilderApi } from '@/features/site-builder/api/siteBuilder.api'
import { queryKeys } from '@/services/queryKeys'
import { SiteStatsRow } from '@/features/site-builder/components/SiteStatsRow'
import { SitesTable } from '@/features/site-builder/components/SitesTable'
import type { Site } from '@/types/domain'
import { useState } from 'react'

const getStats = (sites: Site[]) => {
  const total = sites.length
  const draft = sites.filter((site) => site.status === 'DRAFT').length
  const published = sites.filter((site) => site.status === 'PUBLISHED').length
  return { total, draft, published }
}

export function SiteBuilderDashboard() {
  const pageRef = usePageEnter()
  const navigate = useNavigate()
  const createButtonRef = useHoverLift() as RefObject<HTMLButtonElement>
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: queryKeys.siteBuilder.sites(),
    queryFn: siteBuilderApi.listSites,
  })

  const deleteMutation = useMutation({
    mutationFn: siteBuilderApi.deleteSite,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.siteBuilder.sites() })
      setDeletingId(null)
    },
    onError: () => {
      setDeletingId(null)
    },
  })

  const handleDelete = (siteId: string) => {
    const confirmed = window.confirm('Delete this site? This cannot be undone.')
    if (!confirmed) return
    setDeletingId(siteId)
    deleteMutation.mutate(siteId)
  }

  const sites = data?.items ?? []
  const stats = getStats(sites)

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">One Page Site Builder</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Manage your one-page sites and launch new experiences quickly.
          </p>
        </div>
        <Button ref={createButtonRef} onClick={() => navigate('/tools/site-builder/new')}>
          Create New Site
        </Button>
      </div>

      <SiteStatsRow total={stats.total} draft={stats.draft} published={stats.published} />

      {isError && (
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <p className="text-sm text-accent-500">
            {error instanceof Error ? error.message : 'Unable to load sites.'}
          </p>
        </Card>
      )}

      {!isError && (isLoading || sites.length > 0) && (
        <SitesTable
          sites={sites}
          isLoading={isLoading}
          onDelete={handleDelete}
          deletingId={deletingId}
        />
      )}

      {!isError && !isLoading && sites.length === 0 && (
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <EmptyState
            title="No sites yet"
            description="Create your first one-page site to get started."
            action={<Button onClick={() => navigate('/tools/site-builder/new')}>Create New Site</Button>}
          />
        </Card>
      )}
    </div>
  )
}
