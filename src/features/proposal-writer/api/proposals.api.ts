import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'

export const proposalsApi = {
  getProposals: () => http.get(API_ENDPOINTS.PROPOSALS.LIST),
  createProposal: (data: any) => http.post(API_ENDPOINTS.PROPOSALS.CREATE, data),
}
