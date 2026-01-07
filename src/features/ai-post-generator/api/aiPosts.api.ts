import { http } from '@/services/http'
import { API_ENDPOINTS } from '@/services/endpoints'

export const aiPostsApi = {
  getPosts: () => http.get(API_ENDPOINTS.AI_POST_GENERATOR.POSTS),
  generatePost: (data: any) => http.post(API_ENDPOINTS.AI_POST_GENERATOR.GENERATE, data),
}
