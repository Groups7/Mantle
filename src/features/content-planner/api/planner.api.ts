import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'

export const plannerApi = {
  getCalendar: () => http.get(API_ENDPOINTS.CONTENT_PLANNER.CALENDAR),
  getPosts: () => http.get(API_ENDPOINTS.CONTENT_PLANNER.POSTS),
}
