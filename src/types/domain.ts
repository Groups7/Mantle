export type SiteStatus = 'DRAFT' | 'PUBLISHED'

export type SiteGoal = 'LEAD_GEN' | 'BOOKING' | 'WHATSAPP' | 'CALL' | 'INFO'

export type TemplateKey = 'LEAD_GEN' | 'PORTFOLIO' | 'AGENCY' | 'EVENT' | 'RESTAURANT'

export interface Site {
  id: string
  name: string
  slug: string
  status: SiteStatus
  templateKey: TemplateKey
  branding?: Branding
  goal?: SiteGoal
  description?: string
  createdAt: string
  updatedAt: string
}

export interface Branding {
  logoUrl?: string
  primaryColor: string
  secondaryColor: string
  fontFamily: string
}

export interface CreateSitePayload {
  name: string
  slug: string
  goal: SiteGoal
  description?: string
  templateKey: TemplateKey
  branding: Branding
}
