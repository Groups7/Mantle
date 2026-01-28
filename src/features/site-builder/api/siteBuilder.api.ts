import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'
import type { Branding, CreateSitePayload, Site, SiteGoal, SiteStatus, TemplateKey } from '@/types/domain'

interface SiteListResponse {
  items: Site[]
}

interface SiteResponse {
  item: Site
}

type RawSite = Record<string, unknown>

const templateKeys: TemplateKey[] = ['LEAD_GEN', 'PORTFOLIO', 'AGENCY', 'EVENT', 'RESTAURANT']

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')

const normalizeStatus = (value?: string): SiteStatus => {
  const normalized = value?.toUpperCase() ?? 'DRAFT'
  if (normalized === 'PUBLISHED' || normalized === 'LIVE' || normalized === 'ACTIVE') return 'PUBLISHED'
  return 'DRAFT'
}

const normalizeTemplateKey = (value?: string): TemplateKey => {
  const normalized = value?.toUpperCase() ?? 'LEAD_GEN'
  return (templateKeys.find((key) => key === normalized) ?? 'LEAD_GEN') as TemplateKey
}

const normalizeDate = (value?: string) => {
  if (!value) return new Date().toISOString()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString()
}

const createFallbackId = () => `temp-${Math.random().toString(36).slice(2, 9)}`

const goalKeys: SiteGoal[] = ['LEAD_GEN', 'BOOKING', 'WHATSAPP', 'CALL', 'INFO']

const normalizeGoal = (value?: string): SiteGoal | undefined => {
  if (!value) return undefined
  const normalized = value.toUpperCase()
  return goalKeys.find((key) => key === normalized)
}

const normalizeBranding = (input?: Record<string, unknown>, fallback?: Branding): Branding | undefined => {
  if (!input && !fallback) return undefined
  return {
    logoUrl: (input?.logoUrl as string) || (input?.logo_url as string) || fallback?.logoUrl || '',
    primaryColor: (input?.primaryColor as string) || (input?.primary_color as string) || fallback?.primaryColor || '#2563eb',
    secondaryColor: (input?.secondaryColor as string) || (input?.secondary_color as string) || fallback?.secondaryColor || '#0ea5e9',
    fontFamily: (input?.fontFamily as string) || (input?.font_family as string) || fallback?.fontFamily || 'Open Sans',
  }
}

const mapSite = (input: RawSite, fallback?: Partial<CreateSitePayload>): Site => {
  const name = (input.name as string) || fallback?.name || 'Untitled Site'
  const slug = (input.slug as string) || fallback?.slug || slugify(name)
  const status = normalizeStatus(input.status as string | undefined)
  const templateKey = normalizeTemplateKey(
    (input.templateKey as string) || (input.template_id as string) || fallback?.templateKey
  )
  const createdAt = normalizeDate((input.createdAt as string) || (input.created_at as string))
  const updatedAt = normalizeDate(
    (input.updatedAt as string) || (input.updated_at as string) || (input.created_at as string)
  )
  const id = String((input.id as string) || createFallbackId())
  const goal = normalizeGoal((input.goal as string) || fallback?.goal)
  const description = (input.description as string) || fallback?.description
  const branding = normalizeBranding(input.branding as Record<string, unknown> | undefined, fallback?.branding)

  return {
    id,
    name,
    slug,
    status,
    templateKey,
    goal,
    description,
    branding,
    createdAt,
    updatedAt,
  }
}

const normalizeListResponse = (data: SiteListResponse | Site[] | SiteResponse): SiteListResponse => {
  if (Array.isArray(data)) {
    return { items: data }
  }
  if ('items' in data && Array.isArray(data.items)) {
    return { items: data.items }
  }
  if ('item' in data && data.item) {
    return { items: [data.item] }
  }
  return { items: [] }
}

const normalizeItemResponse = (data: SiteResponse | Site): SiteResponse => {
  if ('item' in data && data.item) {
    return { item: data.item }
  }
  return { item: data as Site }
}

export const siteBuilderApi = {
  listSites: async () => {
    const response = await http.get<SiteListResponse | Site[] | SiteResponse>(API_ENDPOINTS.SITES)
    const normalized = normalizeListResponse(response)
    return { items: normalized.items.map((item) => mapSite(item as unknown as RawSite)) }
  },
  createSite: async (payload: CreateSitePayload) => {
    const response = await http.post<SiteResponse | Site>(API_ENDPOINTS.SITES, payload)
    const normalized = normalizeItemResponse(response)
    return { item: mapSite(normalized.item as unknown as RawSite, payload) }
  },
  getSite: async (siteId: string) => {
    const response = await http.get<SiteResponse | Site>(API_ENDPOINTS.SITE_BY_ID(siteId))
    const normalized = normalizeItemResponse(response)
    return { item: mapSite(normalized.item as unknown as RawSite) }
  },
  updateSite: async (siteId: string, payload: Partial<CreateSitePayload>) => {
    const response = await http.put<SiteResponse | Site>(API_ENDPOINTS.SITE_BY_ID(siteId), payload)
    const normalized = normalizeItemResponse(response)
    return { item: mapSite(normalized.item as unknown as RawSite, payload) }
  },
  deleteSite: async (siteId: string) => {
    return http.delete<{ status: string; id: string }>(API_ENDPOINTS.SITE_BY_ID(siteId))
  },
}
