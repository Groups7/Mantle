import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  PencilSquareIcon, 
  TrashIcon, 
  CheckBadgeIcon,
  SparklesIcon 
} from '@heroicons/react/24/solid'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { clientActivationApi } from '@/features/client-activation/api/clientActivation.api'
import { queryKeys } from '@/services/queryKeys'

const statusConfig: Record<string, { label: string; variant: 'warning' | 'success' | 'default' }> = {
  PENDING: { label: 'Pending', variant: 'warning' },
  ACTIVE: { label: 'Active', variant: 'success' },
  INACTIVE: { label: 'Inactive', variant: 'default' },
}

function formatDate(dateString: string | null): string {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function ClientActivationDashboard() {
  const pageRef = usePageEnter()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: clients = [], isLoading, isError } = useQuery({
    queryKey: queryKeys.clientActivation.list,
    queryFn: clientActivationApi.getClients,
  })

  const activateMutation = useMutation({
    mutationFn: clientActivationApi.activateClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clientActivation.list })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: clientActivationApi.deleteClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clientActivation.list })
    },
  })

  const totalClients = clients.length
  const activeClients = clients.filter((c) => c.status === 'ACTIVE').length
  const pendingClients = clients.filter((c) => c.status === 'PENDING').length

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Client Activation</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Manage and activate your clients
          </p>
        </div>
        <Button type="button" onClick={() => navigate('/tools/client-activation/new')}>
          Add Client
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Clients</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalClients}</p>
          </div>
        </Card>
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">Active</p>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">{activeClients}</p>
          </div>
        </Card>
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">Pending Activation</p>
            <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-400">{pendingClients}</p>
          </div>
        </Card>
      </div>

      {/* Clients Table */}
      <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
        {isLoading && (
          <p className="text-gray-500 dark:text-gray-400">Loading clients...</p>
        )}

        {isError && (
          <p className="text-red-500">Failed to load clients. Please try again.</p>
        )}

        {!isLoading && !isError && clients.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 mb-4">No clients yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">
              Add your first client to get started with activation tracking.
            </p>
            <Button type="button" onClick={() => navigate('/tools/client-activation/new')}>
              Add Your First Client
            </Button>
          </div>
        )}

        {!isLoading && clients.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-primary-300">
                  <th className="text-left py-3 px-3 font-semibold text-gray-700 dark:text-gray-200">S.No</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700 dark:text-gray-200">Client Name</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700 dark:text-gray-200">Joined Date</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700 dark:text-gray-200">Client Manager</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700 dark:text-gray-200">Manager Info</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700 dark:text-gray-200">Client Info</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700 dark:text-gray-200">Business</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700 dark:text-gray-200">Status</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700 dark:text-gray-200">Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => {
                  const statusMeta = statusConfig[client.status] || statusConfig.PENDING
                  return (
                    <tr
                      key={client.id}
                      className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <td className="py-3 px-3 text-gray-900 dark:text-white">{client.sno}</td>
                      <td className="py-3 px-3 font-medium text-gray-900 dark:text-white">{client.clientName}</td>
                      <td className="py-3 px-3 text-gray-600 dark:text-gray-300">{formatDate(client.joinedDate)}</td>
                      <td className="py-3 px-3 text-gray-600 dark:text-gray-300">{client.clientManager || '-'}</td>
                      <td className="py-3 px-3 text-gray-600 dark:text-gray-300">
                        <div className="space-y-0.5">
                          {client.managerEmail && <div className="text-xs">{client.managerEmail}</div>}
                          {client.managerPhone && <div className="text-xs">{client.managerPhone}</div>}
                          {!client.managerEmail && !client.managerPhone && '-'}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-gray-600 dark:text-gray-300">
                        <div className="space-y-0.5">
                          {client.clientEmail && <div className="text-xs">{client.clientEmail}</div>}
                          {client.clientPhone && <div className="text-xs">{client.clientPhone}</div>}
                          {!client.clientEmail && !client.clientPhone && '-'}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-gray-600 dark:text-gray-300 max-w-xs">
                        <div className="space-y-0.5">
                          {client.businessName && (
                            <div className="text-xs font-medium">{client.businessName}</div>
                          )}
                          {client.businessDescription && (
                            <div className="truncate text-xs text-gray-500" title={client.businessDescription}>
                              {client.businessDescription}
                            </div>
                          )}
                          {!client.businessName && !client.businessDescription && '-'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => navigate(`/tools/client-activation/${client.id}/edit`)}
                            className="p-1.5 rounded-md text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                            title="Edit"
                          >
                            <PencilSquareIcon className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/tools/client-activation/${client.id}/generate`)}
                            className="p-1.5 rounded-md text-gray-500 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                            title="Generate"
                          >
                            <SparklesIcon className="h-5 w-5" />
                          </button>
                          {client.status === 'PENDING' && (
                            <button
                              type="button"
                              onClick={() => activateMutation.mutate(client.id)}
                              disabled={activateMutation.isPending}
                              className="p-1.5 rounded-md text-gray-500 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors disabled:opacity-50"
                              title="Activate"
                            >
                              <CheckBadgeIcon className="h-5 w-5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteMutation.mutate(client.id)}
                            disabled={deleteMutation.isPending}
                            className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                            title="Delete"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
