import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'

export interface ProposalGenerateRequest {
  clientName: string
  clientEmail?: string
  projectType: string
  projectDescription: string
  budgetRange?: string
  timeline?: string
  tone?: string
  includeTerms?: boolean
}

export interface ProposalContent {
  title: string
  summary: {
    overview: string
    objectives: string[]
    valueProposition: string
  }
  scope: {
    included: { item: string; description: string }[]
    excluded: string[]
    deliverables: { name: string; description: string; timeline: string }[]
  }
  timeline: {
    totalDuration: string
    phases: { name: string; duration: string; tasks: string[] }[]
  }
  investment: {
    breakdown: { item: string; amount: string; description: string }[]
    total: string
    paymentTerms: string
  }
  terms: {
    validity: string
    revisions: string
    warranty: string
    confidentiality: string
  }
  whyUs: {
    headline: string
    points: { title: string; description: string }[]
  }
  nextSteps: { step: number; action: string; description: string }[]
  error?: string
}

export interface Proposal {
  id: string
  title: string
  clientName: string | null
  clientEmail: string | null
  projectType: string | null
  projectDescription: string | null
  budgetRange: string | null
  timeline: string | null
  status: string
  value: string | null
  content: ProposalContent | null
  createdAt: string
  updatedAt: string
}

export const proposalsApi = {
  getProposals: () => http.get<Proposal[]>(API_ENDPOINTS.PROPOSALS.LIST),
  
  getProposal: (id: string) => http.get<Proposal>(API_ENDPOINTS.PROPOSALS.BY_ID(id)),
  
  createProposal: (data: Partial<Proposal>) => 
    http.post<Proposal>(API_ENDPOINTS.PROPOSALS.CREATE, data),
  
  generateProposal: (data: ProposalGenerateRequest) => 
    http.post<Proposal>(API_ENDPOINTS.PROPOSALS.GENERATE, data),
  
  updateProposal: (id: string, data: Partial<Proposal>) => 
    http.put<Proposal>(API_ENDPOINTS.PROPOSALS.BY_ID(id), data),
  
  deleteProposal: (id: string) => 
    http.delete<{ status: string; id: string }>(API_ENDPOINTS.PROPOSALS.BY_ID(id)),
}
