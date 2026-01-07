import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'

export const signatureApi = {
  getTemplates: () => http.get(API_ENDPOINTS.EMAIL_SIGNATURE.TEMPLATES),
}
