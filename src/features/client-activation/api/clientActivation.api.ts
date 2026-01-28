import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'

export interface SocialLinks {
  linkedin?: string
  twitter?: string
  facebook?: string
  instagram?: string
}

export interface Client {
  id: string
  sno: number
  clientName: string
  joinedDate: string
  clientManager: string | null
  managerEmail: string | null
  managerPhone: string | null
  clientEmail: string | null
  clientPhone: string | null
  businessName: string | null
  businessDescription: string | null
  websiteLink: string | null
  socialLinks: SocialLinks | null
  status: string
  createdAt: string
  updatedAt: string
}

export interface ClientCreate {
  clientName: string
  joinedDate?: string
  clientManager?: string
  managerEmail?: string
  managerPhone?: string
  clientEmail?: string
  clientPhone?: string
  businessName?: string
  businessDescription?: string
  websiteLink?: string
  socialLinks?: SocialLinks
}

export interface ClientUpdate {
  clientName?: string
  joinedDate?: string
  clientManager?: string
  managerEmail?: string
  managerPhone?: string
  clientEmail?: string
  clientPhone?: string
  businessName?: string
  businessDescription?: string
  websiteLink?: string
  socialLinks?: SocialLinks
  status?: string
}

export const clientActivationApi = {
  getClients: () => http.get<Client[]>(API_ENDPOINTS.CLIENT_ACTIVATION.LIST),
  
  getClient: (id: string) => http.get<Client>(API_ENDPOINTS.CLIENT_ACTIVATION.BY_ID(id)),
  
  createClient: (data: ClientCreate) => 
    http.post<Client>(API_ENDPOINTS.CLIENT_ACTIVATION.LIST, data),
  
  updateClient: (id: string, data: ClientUpdate) => 
    http.put<Client>(API_ENDPOINTS.CLIENT_ACTIVATION.BY_ID(id), data),
  
  activateClient: (id: string) => 
    http.post<Client>(API_ENDPOINTS.CLIENT_ACTIVATION.ACTIVATE(id), {}),
  
  deleteClient: (id: string) => 
    http.delete<{ status: string; id: string }>(API_ENDPOINTS.CLIENT_ACTIVATION.BY_ID(id)),
}
