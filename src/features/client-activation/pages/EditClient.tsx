import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { SparklesIcon } from '@heroicons/react/24/solid'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { clientActivationApi, ClientUpdate, SocialLinks } from '@/features/client-activation/api/clientActivation.api'
import { queryKeys } from '@/services/queryKeys'

const fieldClass =
  'w-full rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-400'

export function EditClient() {
  const pageRef = usePageEnter()
  const navigate = useNavigate()
  const { clientId } = useParams<{ clientId: string }>()
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState<ClientUpdate>({})

  const { data: client, isLoading } = useQuery({
    queryKey: queryKeys.clientActivation.detail(clientId!),
    queryFn: () => clientActivationApi.getClient(clientId!),
    enabled: !!clientId,
  })

  useEffect(() => {
    if (client) {
      setFormData({
        clientName: client.clientName,
        joinedDate: client.joinedDate ? client.joinedDate.split('T')[0] : '',
        clientManager: client.clientManager || '',
        managerEmail: client.managerEmail || '',
        managerPhone: client.managerPhone || '',
        clientEmail: client.clientEmail || '',
        clientPhone: client.clientPhone || '',
        businessName: client.businessName || '',
        businessDescription: client.businessDescription || '',
        websiteLink: client.websiteLink || '',
        socialLinks: client.socialLinks || {
          linkedin: '',
          twitter: '',
          facebook: '',
          instagram: '',
        },
      })
    }
  }, [client])

  const updateMutation = useMutation({
    mutationFn: (data: ClientUpdate) => clientActivationApi.updateClient(clientId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.clientActivation.list })
      queryClient.invalidateQueries({ queryKey: queryKeys.clientActivation.detail(clientId!) })
      navigate('/tools/client-activation')
    },
  })

  const updateSocialLink = (key: keyof SocialLinks, value: string) => {
    setFormData({
      ...formData,
      socialLinks: {
        ...formData.socialLinks,
        [key]: value,
      },
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.clientName) return
    updateMutation.mutate(formData)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500 dark:text-gray-400">Loading client...</div>
      </div>
    )
  }

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Client</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Update client details
          </p>
        </div>
        <Button type="button" variant="ghost" onClick={() => navigate('/tools/client-activation')}>
          Cancel
        </Button>
      </div>

      <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Row 1: S.No, Client Name, Joined Date */}
          <div>
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3">Client Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Client Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.clientName || ''}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                  placeholder="Client name"
                  className={fieldClass}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Joined Date
                </label>
                <input
                  type="date"
                  value={formData.joinedDate || ''}
                  onChange={(e) => setFormData({ ...formData, joinedDate: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Business Name
                </label>
                <input
                  type="text"
                  value={formData.businessName || ''}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  placeholder="Company/Business name"
                  className={fieldClass}
                />
              </div>
            </div>
          </div>

          {/* Row 2: Client Manager Info */}
          <div>
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3">Client Manager</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Manager Name
                </label>
                <input
                  type="text"
                  value={formData.clientManager || ''}
                  onChange={(e) => setFormData({ ...formData, clientManager: e.target.value })}
                  placeholder="Manager name"
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Manager Email
                </label>
                <input
                  type="email"
                  value={formData.managerEmail || ''}
                  onChange={(e) => setFormData({ ...formData, managerEmail: e.target.value })}
                  placeholder="manager@email.com"
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Manager Phone
                </label>
                <input
                  type="tel"
                  value={formData.managerPhone || ''}
                  onChange={(e) => setFormData({ ...formData, managerPhone: e.target.value })}
                  placeholder="+1 234 567 8900"
                  className={fieldClass}
                />
              </div>
            </div>
          </div>

          {/* Row 3: Client Contact Info */}
          <div>
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3">Client Contact</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Client Email
                </label>
                <input
                  type="email"
                  value={formData.clientEmail || ''}
                  onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                  placeholder="client@email.com"
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Client Phone
                </label>
                <input
                  type="tel"
                  value={formData.clientPhone || ''}
                  onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                  placeholder="+1 234 567 8900"
                  className={fieldClass}
                />
              </div>
            </div>
          </div>

          {/* Row 4: Business Description */}
          <div>
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3">Business Description</h4>
            <div className="space-y-2">
              <textarea
                value={formData.businessDescription || ''}
                onChange={(e) => setFormData({ ...formData, businessDescription: e.target.value })}
                placeholder="Describe the client's business, services, products..."
                rows={3}
                className={fieldClass}
              />
            </div>
          </div>

          {/* Row 5: Website & Social Media Links */}
          <div>
            <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3">Website & Social Media</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Website
                </label>
                <input
                  type="url"
                  value={formData.websiteLink || ''}
                  onChange={(e) => setFormData({ ...formData, websiteLink: e.target.value })}
                  placeholder="https://example.com"
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  LinkedIn
                </label>
                <input
                  type="url"
                  value={formData.socialLinks?.linkedin || ''}
                  onChange={(e) => updateSocialLink('linkedin', e.target.value)}
                  placeholder="https://linkedin.com/..."
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Twitter/X
                </label>
                <input
                  type="url"
                  value={formData.socialLinks?.twitter || ''}
                  onChange={(e) => updateSocialLink('twitter', e.target.value)}
                  placeholder="https://twitter.com/..."
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Facebook
                </label>
                <input
                  type="url"
                  value={formData.socialLinks?.facebook || ''}
                  onChange={(e) => updateSocialLink('facebook', e.target.value)}
                  placeholder="https://facebook.com/..."
                  className={fieldClass}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                  Instagram
                </label>
                <input
                  type="url"
                  value={formData.socialLinks?.instagram || ''}
                  onChange={(e) => updateSocialLink('instagram', e.target.value)}
                  placeholder="https://instagram.com/..."
                  className={fieldClass}
                />
              </div>
            </div>
          </div>

          {updateMutation.isError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              Failed to update client. Please try again.
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => navigate('/tools/client-activation')}>
              Cancel
            </Button>
            <Button type="submit" disabled={!formData.clientName || updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button 
              type="button" 
              onClick={() => navigate(`/tools/client-activation/${clientId}/generate`)}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white"
            >
              <SparklesIcon className="h-4 w-4" />
              Generate
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
