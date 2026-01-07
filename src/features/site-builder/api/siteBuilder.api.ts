import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'

// API stubs - these would connect to your Python backend
export const siteBuilderApi = {
  getSites: () => http.get(API_ENDPOINTS.SITE_BUILDER.SITES),
  getTemplates: () => http.get(API_ENDPOINTS.SITE_BUILDER.TEMPLATES),
  createSite: (data: any) => http.post(API_ENDPOINTS.SITE_BUILDER.SITES, data),
}
