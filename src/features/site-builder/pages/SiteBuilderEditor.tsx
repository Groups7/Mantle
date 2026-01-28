import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { siteBuilderApi } from '@/features/site-builder/api/siteBuilder.api'
import { queryKeys } from '@/services/queryKeys'
import { HttpError } from '@/services/http'
import type { Branding, SiteGoal, SiteStatus } from '@/types/domain'

const statusConfig: Record<SiteStatus, { label: string; variant: 'warning' | 'success' }> = {
  DRAFT: { label: 'Draft', variant: 'warning' },
  PUBLISHED: { label: 'Published', variant: 'success' },
}

interface LocationState {
  justCreated?: boolean
  siteName?: string
}

type SectionType = 'hero' | 'features' | 'testimonials' | 'gallery' | 'pricing' | 'faq' | 'contact'

interface SectionContent {
  heading: string
  subheading: string
  body: string
  ctaLabel: string
  ctaLink: string
}

interface SectionDefinition {
  type: SectionType
  title: string
  description: string
  defaults: SectionContent
}

interface SectionInstance {
  id: string
  type: SectionType
  content: SectionContent
}

const SECTION_LIBRARY: SectionDefinition[] = [
  {
    type: 'hero',
    title: 'Hero',
    description: 'Headline, subheading, and CTA.',
    defaults: {
      heading: 'Capture attention instantly',
      subheading: 'Introduce your brand and guide visitors to your main action.',
      body: 'Share your key value proposition with a short supporting sentence.',
      ctaLabel: 'Get Started',
      ctaLink: '#contact',
    },
  },
  {
    type: 'features',
    title: 'Features',
    description: 'Highlight key benefits.',
    defaults: {
      heading: 'Feature highlights',
      subheading: 'Show the top reasons customers choose you.',
      body: 'List 3-4 key features in a clean grid.',
      ctaLabel: 'View Features',
      ctaLink: '#features',
    },
  },
  {
    type: 'testimonials',
    title: 'Testimonials',
    description: 'Customer social proof.',
    defaults: {
      heading: 'Loved by customers',
      subheading: 'Build trust with short testimonials.',
      body: 'Add quotes from your happiest clients.',
      ctaLabel: 'Read Reviews',
      ctaLink: '#reviews',
    },
  },
  {
    type: 'gallery',
    title: 'Gallery',
    description: 'Showcase visuals.',
    defaults: {
      heading: 'Gallery',
      subheading: 'Showcase your best work.',
      body: 'Add 6-8 images that reflect your brand.',
      ctaLabel: 'View Gallery',
      ctaLink: '#gallery',
    },
  },
  {
    type: 'pricing',
    title: 'Pricing',
    description: 'Plans and comparisons.',
    defaults: {
      heading: 'Pricing plans',
      subheading: 'Make it easy to choose a plan.',
      body: 'Highlight the best value plan clearly.',
      ctaLabel: 'Compare Plans',
      ctaLink: '#pricing',
    },
  },
  {
    type: 'faq',
    title: 'FAQ',
    description: 'Answer common questions.',
    defaults: {
      heading: 'Frequently asked questions',
      subheading: 'Clear answers reduce friction.',
      body: 'Answer 4-6 common questions.',
      ctaLabel: 'View FAQ',
      ctaLink: '#faq',
    },
  },
  {
    type: 'contact',
    title: 'Contact',
    description: 'Contact form and details.',
    defaults: {
      heading: 'Let’s work together',
      subheading: 'Provide a simple way to reach you.',
      body: 'Add your email, phone, or booking link.',
      ctaLabel: 'Contact Us',
      ctaLink: '#contact',
    },
  },
]

const createId = () => `section-${Math.random().toString(36).slice(2, 9)}`

export function SiteBuilderEditor() {
  const pageRef = usePageEnter()
  const { siteId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState | null

  const { data, isLoading, isError, error } = useQuery({
    queryKey: siteId ? queryKeys.siteBuilder.site(siteId) : ['siteBuilder', 'site', 'missing'],
    queryFn: () => siteBuilderApi.getSite(siteId || ''),
    enabled: Boolean(siteId),
  })

  const site = data?.item
  
  interface DraftData {
    name?: string
    slug?: string
    goal?: SiteGoal
    description?: string
    branding?: Branding
  }
  
  const draft = useMemo(() => {
    if (!siteId) return null
    try {
      const raw = localStorage.getItem(`site-builder:${siteId}:draft`)
      return raw ? (JSON.parse(raw) as DraftData) : null
    } catch {
      return null
    }
  }, [siteId])
  
  // Get branding from site or draft
  const branding = site?.branding || draft?.branding
  const statusMeta = site ? statusConfig[site.status] : statusConfig.DRAFT
  const displayName = site?.name || draft?.name || 'Untitled Site'
  const displaySlug = site?.slug || draft?.slug
  const isNotFound = error instanceof HttpError && error.status === 404
  const showDraftNotice = isError && Boolean(draft)
  const [canvasSections, setCanvasSections] = useState<SectionInstance[]>([])
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null)
  const [isEditMode, setIsEditMode] = useState(false)

  useEffect(() => {
    if (!siteId) return
    try {
      const raw = localStorage.getItem(`site-builder:${siteId}:layout`)
      if (!raw) return
      const parsed = JSON.parse(raw) as SectionInstance[]
      if (Array.isArray(parsed)) {
        setCanvasSections(parsed)
        if (parsed.length > 0 && !activeSectionId) {
          setActiveSectionId(parsed[0].id)
        }
      }
    } catch {
      // Ignore invalid stored layout.
    }
  }, [siteId])

  useEffect(() => {
    if (!siteId) return
    try {
      localStorage.setItem(`site-builder:${siteId}:layout`, JSON.stringify(canvasSections))
    } catch {
      // Ignore storage issues.
    }
  }, [siteId, canvasSections])

  if (!siteId) {
    return (
      <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
        <p className="text-sm text-gray-600 dark:text-gray-300">Site not found.</p>
      </Card>
    )
  }

  const handleLibraryDragStart = (event: React.DragEvent<HTMLDivElement>, section: SectionDefinition) => {
    event.dataTransfer.setData(
      'text/plain',
      JSON.stringify({ source: 'library', type: section.type })
    )
    event.dataTransfer.effectAllowed = 'copy'
  }

  const handleCanvasDragStart = (event: React.DragEvent<HTMLDivElement>, sectionId: string) => {
    event.dataTransfer.setData(
      'text/plain',
      JSON.stringify({ source: 'canvas', sectionId })
    )
    event.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
  }

  const createSectionFromType = (type: SectionType): SectionInstance => {
    const definition = SECTION_LIBRARY.find((item) => item.type === type)
    return {
      id: createId(),
      type,
      content: definition ? definition.defaults : {
        heading: 'Section heading',
        subheading: 'Section subheading',
        body: 'Section body copy.',
        ctaLabel: 'Learn More',
        ctaLink: '#',
      },
    }
  }

  const moveSection = (sectionId: string, targetIndex: number) => {
    setCanvasSections((prev) => {
      const currentIndex = prev.findIndex((item) => item.id === sectionId)
      if (currentIndex < 0) return prev
      const updated = [...prev]
      const [item] = updated.splice(currentIndex, 1)
      updated.splice(targetIndex, 0, item)
      return updated
    })
  }

  const handleDropOnCanvas = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    const raw = event.dataTransfer.getData('text/plain')
    if (!raw) return
    try {
      const payload = JSON.parse(raw) as { source: string; type?: SectionType; sectionId?: string }
      if (payload.source === 'library' && payload.type) {
        setCanvasSections((prev) => [...prev, createSectionFromType(payload.type as SectionType)])
      }
      if (payload.source === 'canvas' && payload.sectionId) {
        moveSection(payload.sectionId, canvasSections.length)
      }
    } catch {
      // Ignore invalid payloads.
    }
  }

  const handleDropOnSection = (event: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    event.preventDefault()
    const raw = event.dataTransfer.getData('text/plain')
    if (!raw) return
    try {
      const payload = JSON.parse(raw) as { source: string; type?: SectionType; sectionId?: string }
      if (payload.source === 'library' && payload.type) {
        setCanvasSections((prev) => {
          const updated = [...prev]
          updated.splice(targetIndex, 0, createSectionFromType(payload.type as SectionType))
          return updated
        })
      }
      if (payload.source === 'canvas' && payload.sectionId) {
        moveSection(payload.sectionId, targetIndex)
      }
    } catch {
      // Ignore invalid payloads.
    }
  }

  const handleRemoveSection = (sectionId: string) => {
    setCanvasSections((prev) => prev.filter((item) => item.id !== sectionId))
    if (activeSectionId === sectionId) {
      setActiveSectionId(null)
    }
  }

  const handleSelectSection = (sectionId: string) => {
    setActiveSectionId(sectionId)
  }

  const handleSectionContentChange = (
    sectionId: string,
    field: keyof SectionContent,
    value: string
  ) => {
    setCanvasSections((prev) =>
      prev.map((section) =>
        section.id === sectionId
          ? { ...section, content: { ...section.content, [field]: value } }
          : section
      )
    )
  }

  return (
    <div ref={pageRef} className="space-y-6">
      {state?.justCreated && (
        <div className="rounded-lg border border-success-200 bg-success-50 px-4 py-3 text-sm text-success-700">
          {state.siteName ? `${state.siteName} created successfully.` : 'Site created successfully.'}
        </div>
      )}

      {showDraftNotice && (
        <div className="rounded-lg border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-700">
          {isNotFound
            ? 'Backend data not available yet. Showing saved draft values.'
            : 'Backend is unreachable. Showing saved draft values.'}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {isLoading ? 'Loading site...' : displayName}
          </h1>
          <div className="flex items-center gap-2">
            {!isLoading && statusMeta && (
              <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
            )}
            {displaySlug && <span className="text-xs text-gray-500 dark:text-gray-400">{displaySlug}</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(`/tools/site-builder/${siteId}/preview`)}
          >
            Preview
          </Button>
          {!isEditMode ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsEditMode(true)}
            >
              Edit Layout
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsEditMode(false)}
            >
              Done Editing
            </Button>
          )}
          <Button type="button" disabled>
            Publish
          </Button>
        </div>
      </div>

      {isError && !draft && (
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <p className="text-sm text-accent-500">
            {error instanceof Error ? error.message : 'Unable to load site details.'}
          </p>
        </Card>
      )}

      {!isError && !isEditMode && (
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Page Sections</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Click "Edit Layout" to customize with drag-and-drop
              </p>
            </div>
            
            {canvasSections.length === 0 ? (
              <div className="rounded-lg border border-dashed border-gray-200 dark:border-primary-300 p-8 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Your page is ready! Click "Edit Layout" to add and arrange sections.
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setIsEditMode(true)}
                >
                  Start Customizing
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {canvasSections.map((section, index) => (
                  <div
                    key={`${section.id}-${index}`}
                    className="rounded-lg border border-gray-200 dark:border-primary-300 bg-gray-50 dark:bg-gray-800/50 px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900 text-xs font-medium text-primary-600 dark:text-primary-300">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {section.content.heading}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {section.content.subheading}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Branding Section - shown when not in edit mode */}
      {!isError && !isEditMode && branding && (
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Branding</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">Primary Color</p>
                <div className="flex items-center gap-2">
                  <div
                    className="h-8 w-8 rounded-lg border border-gray-200 dark:border-primary-300"
                    style={{ backgroundColor: branding.primaryColor }}
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-200">{branding.primaryColor}</span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">Secondary Color</p>
                <div className="flex items-center gap-2">
                  <div
                    className="h-8 w-8 rounded-lg border border-gray-200 dark:border-primary-300"
                    style={{ backgroundColor: branding.secondaryColor }}
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-200">{branding.secondaryColor}</span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">Font Family</p>
                <span className="text-sm text-gray-700 dark:text-gray-200">{branding.fontFamily}</span>
              </div>
              {branding.logoUrl && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Logo</p>
                  <img
                    src={branding.logoUrl}
                    alt="Site logo"
                    className="h-8 w-auto rounded"
                  />
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {!isError && isEditMode && (
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr_260px] gap-4">
          <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Sections</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Drag and drop sections into your page layout.
            </p>
            <div className="mt-4 space-y-2">
              {SECTION_LIBRARY.map((section) => (
                <div
                  key={section.type}
                  draggable
                  onDragStart={(event) => handleLibraryDragStart(event, section)}
                  className="rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark px-3 py-2 text-xs text-gray-700 dark:text-gray-200 cursor-grab active:cursor-grabbing"
                >
                  <p className="text-sm font-medium">{section.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{section.description}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300 min-h-[320px]">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Canvas Preview</h3>
            <div
              className="min-h-[200px] rounded-lg border border-dashed border-gray-200 dark:border-primary-300 p-4 space-y-3"
              onDragOver={handleDragOver}
              onDrop={handleDropOnCanvas}
            >
              {canvasSections.length === 0 ? (
                <div className="flex h-32 items-center justify-center text-xs text-gray-400">
                  Drop sections here to build your page.
                </div>
              ) : (
                canvasSections.map((section, index) => (
                  <div
                    key={`${section.id}-${index}`}
                    className={`rounded-lg border px-3 py-2 flex items-center justify-between cursor-grab active:cursor-grabbing ${
                      activeSectionId === section.id
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark'
                    }`}
                    draggable
                    onDragStart={(event) => handleCanvasDragStart(event, section.id)}
                    onDragOver={handleDragOver}
                    onDrop={(event) => handleDropOnSection(event, index)}
                    onClick={() => handleSelectSection(section.id)}
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {section.content.heading}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {section.content.subheading}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveSection(section.id)
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Properties</h3>
            {activeSectionId ? (
              <div className="space-y-3">
                {canvasSections
                  .filter((section) => section.id === activeSectionId)
                  .map((section) => (
                    <div key={section.id} className="space-y-3">
                      <div>
                        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Heading</label>
                        <input
                          value={section.content.heading}
                          onChange={(event) =>
                            handleSectionContentChange(section.id, 'heading', event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Subheading</label>
                        <input
                          value={section.content.subheading}
                          onChange={(event) =>
                            handleSectionContentChange(section.id, 'subheading', event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Body</label>
                        <textarea
                          value={section.content.body}
                          onChange={(event) =>
                            handleSectionContentChange(section.id, 'body', event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                          rows={3}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">CTA Label</label>
                        <input
                          value={section.content.ctaLabel}
                          onChange={(event) =>
                            handleSectionContentChange(section.id, 'ctaLabel', event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 dark:text-gray-300">CTA Link</label>
                        <input
                          value={section.content.ctaLink}
                          onChange={(event) =>
                            handleSectionContentChange(section.id, 'ctaLink', event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100"
                        />
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Select a section to edit its content and styles.
              </p>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
