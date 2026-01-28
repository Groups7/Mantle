import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'

export interface ContentPost {
  id: string
  title: string
  content: string | null
  channel: string
  status: string
  scheduledDate: string | null
  publishedDate: string | null
  tags: string[]
  mediaUrls: string[]
  aiGenerated: Record<string, unknown> | null
  createdAt: string
  updatedAt: string
}

export interface ContentPostCreate {
  title: string
  content?: string
  channel: string
  status?: string
  scheduledDate?: string
  tags?: string[]
  mediaUrls?: string[]
}

export interface ContentPostUpdate {
  title?: string
  content?: string
  channel?: string
  status?: string
  scheduledDate?: string
  tags?: string[]
  mediaUrls?: string[]
}

export interface ContentIdeaRequest {
  topic: string
  channel: string
  tone?: string
  count?: number
}

export interface ContentIdea {
  title: string
  content: string
  hashtags: string[]
  bestTimeToPost: string
  engagementTip: string
}

export interface ContentIdeasResponse {
  ideas: ContentIdea[]
  error?: string
}

export const plannerApi = {
  getCalendar: () => http.get(API_ENDPOINTS.CONTENT_PLANNER.CALENDAR),
  
  getPosts: () => http.get<ContentPost[]>(API_ENDPOINTS.CONTENT_PLANNER.POSTS),
  
  getPost: (id: string) => http.get<ContentPost>(API_ENDPOINTS.CONTENT_PLANNER.POST_BY_ID(id)),
  
  createPost: (data: ContentPostCreate) => 
    http.post<ContentPost>(API_ENDPOINTS.CONTENT_PLANNER.POSTS, data),
  
  updatePost: (id: string, data: ContentPostUpdate) => 
    http.put<ContentPost>(API_ENDPOINTS.CONTENT_PLANNER.POST_BY_ID(id), data),
  
  deletePost: (id: string) => 
    http.delete<{ status: string; id: string }>(API_ENDPOINTS.CONTENT_PLANNER.POST_BY_ID(id)),
  
  generateIdeas: (data: ContentIdeaRequest) => 
    http.post<ContentIdeasResponse>(API_ENDPOINTS.CONTENT_PLANNER.GENERATE_IDEAS, data),
}
