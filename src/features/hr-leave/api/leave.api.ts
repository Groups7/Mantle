import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'

export const leaveApi = {
  getRequests: () => http.get(API_ENDPOINTS.HR_LEAVE.REQUESTS),
  getBalances: () => http.get(API_ENDPOINTS.HR_LEAVE.BALANCES),
}
