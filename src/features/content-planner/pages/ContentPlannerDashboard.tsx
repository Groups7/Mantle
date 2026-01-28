import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { plannerApi, ContentPost } from '@/features/content-planner/api/planner.api'
import { queryKeys } from '@/services/queryKeys'

const statusConfig: Record<string, { label: string; variant: 'warning' | 'success' | 'default' }> = {
  DRAFT: { label: 'Draft', variant: 'warning' },
  SCHEDULED: { label: 'Scheduled', variant: 'default' },
  PUBLISHED: { label: 'Published', variant: 'success' },
}

const channelColors: Record<string, string> = {
  linkedin: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  twitter: 'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300',
  instagram: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300',
  facebook: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  blog: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
}

function formatDate(dateString: string | null): string {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatTime(dateString: string | null): string {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

// Simple calendar component
function CalendarView({ posts }: { posts: ContentPost[] }) {
  const [currentDate, setCurrentDate] = useState(new Date())
  
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startingDay = firstDay.getDay()
  
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1))
  
  // Group posts by date
  const postsByDate: Record<string, ContentPost[]> = {}
  posts.forEach(post => {
    if (post.scheduledDate) {
      const dateKey = new Date(post.scheduledDate).toISOString().split('T')[0]
      if (!postsByDate[dateKey]) postsByDate[dateKey] = []
      postsByDate[dateKey].push(post)
    }
  })
  
  const days = []
  for (let i = 0; i < startingDay; i++) {
    days.push(<div key={`empty-${i}`} className="h-24 bg-gray-50 dark:bg-gray-800/30" />)
  }
  
  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const dayPosts = postsByDate[dateKey] || []
    const isToday = new Date().toISOString().split('T')[0] === dateKey
    
    days.push(
      <div 
        key={day} 
        className={`h-24 border border-gray-100 dark:border-gray-700 p-1 overflow-hidden ${
          isToday ? 'bg-primary-50 dark:bg-primary-900/20' : 'bg-white dark:bg-cyber-dark'
        }`}
      >
        <div className={`text-xs font-medium mb-1 ${isToday ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500'}`}>
          {day}
        </div>
        <div className="space-y-0.5">
          {dayPosts.slice(0, 2).map((post, i) => (
            <div 
              key={i} 
              className={`text-xs px-1 py-0.5 rounded truncate ${channelColors[post.channel] || 'bg-gray-100'}`}
            >
              {post.title}
            </div>
          ))}
          {dayPosts.length > 2 && (
            <div className="text-xs text-gray-400">+{dayPosts.length - 2} more</div>
          )}
        </div>
      </div>
    )
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{monthName}</h3>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={prevMonth}>&lt;</Button>
          <Button type="button" variant="ghost" onClick={nextMonth}>&gt;</Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-px bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-xs font-medium text-gray-500 text-center py-2 bg-gray-50 dark:bg-gray-800">
            {day}
          </div>
        ))}
        {days}
      </div>
    </div>
  )
}

export function ContentPlannerDashboard() {
  const pageRef = usePageEnter()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list')

  const { data: posts = [], isLoading, isError } = useQuery({
    queryKey: queryKeys.contentPlanner.posts,
    queryFn: plannerApi.getPosts,
  })

  const deleteMutation = useMutation({
    mutationFn: plannerApi.deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contentPlanner.posts })
    },
  })

  const totalPosts = posts.length
  const scheduledPosts = posts.filter((p) => p.status === 'SCHEDULED').length
  const publishedPosts = posts.filter((p) => p.status === 'PUBLISHED').length

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Calendar Content Planner</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Organize and schedule your content across all platforms
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            type="button" 
            variant={viewMode === 'list' ? 'secondary' : 'ghost'}
            onClick={() => setViewMode('list')}
          >
            List
          </Button>
          <Button 
            type="button" 
            variant={viewMode === 'calendar' ? 'secondary' : 'ghost'}
            onClick={() => setViewMode('calendar')}
          >
            Calendar
          </Button>
          <Button type="button" onClick={() => navigate('/tools/content-planner/new')}>
            Create Post
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Posts</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalPosts}</p>
          </div>
        </Card>
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">Scheduled</p>
            <p className="text-3xl font-bold text-primary-600 dark:text-primary-400">{scheduledPosts}</p>
          </div>
        </Card>
        <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
          <div className="space-y-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">Published</p>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">{publishedPosts}</p>
          </div>
        </Card>
      </div>

      {/* Content Area */}
      <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
        {isLoading && (
          <p className="text-gray-500 dark:text-gray-400">Loading posts...</p>
        )}

        {isError && (
          <p className="text-red-500">Failed to load posts. Please try again.</p>
        )}

        {!isLoading && !isError && posts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 mb-4">No content planned yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mb-6">
              Start planning your content calendar to stay organized and consistent.
            </p>
            <Button type="button" onClick={() => navigate('/tools/content-planner/new')}>
              Plan Your First Content
            </Button>
          </div>
        )}

        {!isLoading && posts.length > 0 && viewMode === 'calendar' && (
          <CalendarView posts={posts} />
        )}

        {!isLoading && posts.length > 0 && viewMode === 'list' && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">All Posts</h3>
            {posts.map((post) => {
              const statusMeta = statusConfig[post.status] || statusConfig.DRAFT
              return (
                <div
                  key={post.id}
                  className="flex items-center justify-between p-4 border border-gray-200 dark:border-primary-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{post.title}</p>
                      <span className={`text-xs px-2 py-0.5 rounded ${channelColors[post.channel] || 'bg-gray-100'}`}>
                        {post.channel}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                      {post.scheduledDate && (
                        <span>Scheduled: {formatDate(post.scheduledDate)} {formatTime(post.scheduledDate)}</span>
                      )}
                      {post.content && (
                        <span className="truncate max-w-xs">{post.content.substring(0, 50)}...</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => deleteMutation.mutate(post.id)}
                      disabled={deleteMutation.isPending}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
