import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'

export const onboardingApi = {
  getChecklists: () => http.get(API_ENDPOINTS.ONBOARDING.CHECKLISTS),
}
