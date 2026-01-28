import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { siteBuilderApi } from '@/features/site-builder/api/siteBuilder.api'
import { queryKeys } from '@/services/queryKeys'
import { HttpError } from '@/services/http'
import type { CreateSitePayload, TemplateKey } from '@/types/domain'

type SectionType = 'hero' | 'features' | 'testimonials' | 'gallery' | 'pricing' | 'faq' | 'contact'

interface SectionContent {
  heading: string
  subheading: string
  body: string
  ctaLabel: string
  ctaLink: string
}

interface SectionInstance {
  id: string
  type: SectionType
  content: SectionContent
}

const previewTemplates: Record<TemplateKey, { title: string; summary: string; sections: string[] }> = {
  LEAD_GEN: {
    title: 'Lead Generation',
    summary: 'Capture new leads with focused messaging and a clear call to action.',
    sections: ['Hero', 'Benefits', 'Testimonials', 'CTA'],
  },
  PORTFOLIO: {
    title: 'Portfolio Showcase',
    summary: 'Display your best work with curated galleries and highlights.',
    sections: ['Hero', 'Featured Work', 'Case Studies', 'Contact'],
  },
  AGENCY: {
    title: 'Agency Pitch',
    summary: 'Tell your story and showcase services with a premium layout.',
    sections: ['Hero', 'Services', 'Process', 'CTA'],
  },
  EVENT: {
    title: 'Event Promotion',
    summary: 'Highlight sessions, speakers, and ticket details.',
    sections: ['Hero', 'Agenda', 'Speakers', 'Tickets'],
  },
  RESTAURANT: {
    title: 'Restaurant Menu',
    summary: 'Showcase signature dishes, reviews, and reservations.',
    sections: ['Hero', 'Menu', 'Gallery', 'Reserve'],
  },
}

const defaultBranding = {
  primaryColor: '#2563eb',
  secondaryColor: '#0ea5e9',
  fontFamily: 'Open Sans',
  logoUrl: '',
}

export function SitePreview() {
  const pageRef = usePageEnter()
  const { siteId } = useParams()
  const navigate = useNavigate()

  const { data, isLoading, isError, error } = useQuery({
    queryKey: siteId ? queryKeys.siteBuilder.site(siteId) : ['siteBuilder', 'site', 'missing'],
    queryFn: () => siteBuilderApi.getSite(siteId || ''),
    enabled: Boolean(siteId),
  })

  const draft = useMemo(() => {
    if (!siteId) return null
    try {
      const raw = localStorage.getItem(`site-builder:${siteId}:draft`)
      return raw ? (JSON.parse(raw) as CreateSitePayload) : null
    } catch {
      return null
    }
  }, [siteId])

  const layout = useMemo(() => {
    if (!siteId) return []
    try {
      const raw = localStorage.getItem(`site-builder:${siteId}:layout`)
      const parsed = raw ? (JSON.parse(raw) as SectionInstance[]) : []
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }, [siteId])

  const site = data?.item
  const templateKey = (site?.templateKey ?? draft?.templateKey ?? 'LEAD_GEN') as TemplateKey
  const template = previewTemplates[templateKey]
  const branding = draft?.branding ?? defaultBranding
  const isNotFound = error instanceof HttpError && error.status === 404
  const hasDraft = Boolean(draft)
  const showPreview = !isError || hasDraft
  const showError = isError && !hasDraft

  if (!siteId) {
    return (
      <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
        <p className="text-sm text-gray-600 dark:text-gray-300">Site not found.</p>
      </Card>
    )
  }

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Site Preview</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            {isLoading ? 'Loading preview...' : site?.name || draft?.name || 'Untitled Site'}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => navigate(`/tools/site-builder/${siteId}/builder`)}>
          Back to Builder
        </Button>
      </div>

      {showError && (
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <p className="text-sm text-accent-500">
            {error instanceof Error ? error.message : 'Unable to load site details.'}
          </p>
        </Card>
      )}

      {showPreview && (
        <div
          className="rounded-2xl border border-gray-200 dark:border-primary-300 overflow-hidden bg-white dark:bg-cyber-dark shadow-card"
          style={{ fontFamily: branding.fontFamily }}
        >
          {isError && hasDraft && (
            <div className="px-8 py-3 text-sm text-warning-700 bg-warning-50 border-b border-warning-200">
              {isNotFound
                ? 'Backend preview not available yet. Showing saved draft instead.'
                : 'Preview loaded from local draft. Backend is unreachable.'}
            </div>
          )}
          <div
            className="px-8 py-12 text-white"
            style={{
              background: `linear-gradient(135deg, ${branding.primaryColor}, ${branding.secondaryColor})`,
            }}
          >
            <div className="flex items-center gap-4">
              {branding.logoUrl ? (
                <img src={branding.logoUrl} alt="Logo" className="h-12 w-12 rounded-lg bg-white/20 p-2" />
              ) : (
                <div className="h-12 w-12 rounded-lg bg-white/20 flex items-center justify-center text-sm">
                  Logo
                </div>
              )}
              <div>
                <p className="text-sm uppercase tracking-wide text-white/80">{template.title}</p>
                <h2 className="text-3xl font-semibold mt-1">{site?.name || draft?.name || 'Untitled Site'}</h2>
              </div>
            </div>
            <p className="mt-4 text-white/90 max-w-2xl">{template.summary}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm"
              >
                Primary Action
              </button>
              <button
                type="button"
                className="rounded-lg border border-white/60 px-4 py-2 text-sm font-semibold text-white"
              >
                Secondary Action
              </button>
            </div>
          </div>

          <div className="px-8 py-10 space-y-8">
            <div className="grid gap-4 md:grid-cols-3">
              {(layout.length > 0
                ? layout
                : template.sections.map((section, index) => ({
                    id: `template-${index}`,
                    type: 'hero' as SectionType,
                    content: {
                      heading: section,
                      subheading: `Preview content for the ${section.toLowerCase()} section.`,
                      body: 'Add your own content in the builder.',
                      ctaLabel: 'Learn More',
                      ctaLink: '#',
                    },
                  }))
              ).map((section) => (
                <div key={section.id} className="rounded-xl border border-gray-200 dark:border-primary-300 p-4">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {section.content.heading}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    {section.content.subheading}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-dashed border-gray-200 dark:border-primary-300 p-6 text-center">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Section Block Preview</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Additional sections will appear here once you start building.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
