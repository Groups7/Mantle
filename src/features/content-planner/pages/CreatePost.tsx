import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { plannerApi, ContentPostCreate, ContentIdea } from '@/features/content-planner/api/planner.api'
import { queryKeys } from '@/services/queryKeys'

const CHANNELS = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'twitter', label: 'Twitter/X' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'blog', label: 'Blog' },
]

const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'humorous', label: 'Humorous' },
  { value: 'inspirational', label: 'Inspirational' },
  { value: 'educational', label: 'Educational' },
]

const fieldClass =
  'w-full rounded-lg border border-gray-200 dark:border-primary-300 bg-white dark:bg-cyber-dark px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-400'

export function CreatePost() {
  const pageRef = usePageEnter()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState<ContentPostCreate>({
    title: '',
    content: '',
    channel: 'linkedin',
    status: 'DRAFT',
    scheduledDate: '',
    tags: [],
  })

  const [ideaTopic, setIdeaTopic] = useState('')
  const [ideaTone, setIdeaTone] = useState('professional')
  const [generatedIdeas, setGeneratedIdeas] = useState<ContentIdea[]>([])
  const [tagsInput, setTagsInput] = useState('')

  const createMutation = useMutation({
    mutationFn: plannerApi.createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contentPlanner.posts })
      queryClient.invalidateQueries({ queryKey: queryKeys.contentPlanner.calendar })
      navigate('/tools/content-planner')
    },
  })

  const generateMutation = useMutation({
    mutationFn: plannerApi.generateIdeas,
    onSuccess: (data) => {
      if (data.ideas) {
        setGeneratedIdeas(data.ideas)
      }
    },
  })

  const handleChange = (field: keyof ContentPostCreate, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.channel) return
    
    const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean)
    createMutation.mutate({ ...formData, tags })
  }

  const handleGenerateIdeas = () => {
    if (!ideaTopic) return
    generateMutation.mutate({
      topic: ideaTopic,
      channel: formData.channel,
      tone: ideaTone,
      count: 5,
    })
  }

  const applyIdea = (idea: ContentIdea) => {
    setFormData((prev) => ({
      ...prev,
      title: idea.title,
      content: idea.content,
    }))
    setTagsInput(idea.hashtags.join(', '))
  }

  const isValid = formData.title && formData.channel

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Content Post</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Plan and schedule your social media content
          </p>
        </div>
        <Button type="button" variant="ghost" onClick={() => navigate('/tools/content-planner')}>
          Cancel
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit}>
            <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Channel <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.channel}
                      onChange={(e) => handleChange('channel', e.target.value)}
                      className={fieldClass}
                      required
                    >
                      {CHANNELS.map((ch) => (
                        <option key={ch.value} value={ch.value}>{ch.label}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => handleChange('status', e.target.value)}
                      className={fieldClass}
                    >
                      <option value="DRAFT">Draft</option>
                      <option value="SCHEDULED">Scheduled</option>
                      <option value="PUBLISHED">Published</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    placeholder="Enter post title..."
                    className={fieldClass}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Content
                  </label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => handleChange('content', e.target.value)}
                    placeholder="Write your post content..."
                    rows={6}
                    className={fieldClass}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formData.content?.length || 0} characters
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Schedule Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.scheduledDate}
                      onChange={(e) => handleChange('scheduledDate', e.target.value)}
                      className={fieldClass}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      placeholder="marketing, social, tips"
                      className={fieldClass}
                    />
                  </div>
                </div>

                {createMutation.isError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    Failed to create post. Please try again.
                  </div>
                )}

                <div className="flex justify-end gap-3">
                  <Button type="button" variant="secondary" onClick={() => navigate('/tools/content-planner')}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={!isValid || createMutation.isPending}>
                    {createMutation.isPending ? 'Creating...' : 'Create Post'}
                  </Button>
                </div>
              </div>
            </Card>
          </form>
        </div>

        {/* AI Ideas Panel */}
        <div className="space-y-4">
          <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">AI Content Ideas</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Generate content ideas using AI
              </p>
              
              <div className="space-y-3">
                <input
                  type="text"
                  value={ideaTopic}
                  onChange={(e) => setIdeaTopic(e.target.value)}
                  placeholder="Enter topic (e.g., product launch)"
                  className={fieldClass}
                />
                
                <select
                  value={ideaTone}
                  onChange={(e) => setIdeaTone(e.target.value)}
                  className={fieldClass}
                >
                  {TONES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
                
                <Button 
                  type="button" 
                  variant="secondary" 
                  className="w-full"
                  onClick={handleGenerateIdeas}
                  disabled={!ideaTopic || generateMutation.isPending}
                >
                  {generateMutation.isPending ? 'Generating...' : 'Generate Ideas'}
                </Button>
              </div>
            </div>
          </Card>

          {generatedIdeas.length > 0 && (
            <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900 dark:text-white">Generated Ideas</h4>
                {generatedIdeas.map((idea, i) => (
                  <div 
                    key={i} 
                    className="p-3 border border-gray-200 dark:border-primary-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer"
                    onClick={() => applyIdea(idea)}
                  >
                    <p className="font-medium text-sm text-gray-900 dark:text-white">{idea.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{idea.content}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {idea.hashtags?.slice(0, 3).map((tag, j) => (
                        <span key={j} className="text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">Click to use this idea</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
