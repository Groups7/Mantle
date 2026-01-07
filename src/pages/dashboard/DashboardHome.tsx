import { useQuery } from '@tanstack/react-query'
import { ToolCard } from '@/components/dashboard/ToolCard'
import { http } from '@/services/http'
import { queryKeys } from '@/services/queryKeys'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { useRevealList } from '@/animations/hooks/useRevealList'
import {
  GlobeAltIcon,
  DocumentTextIcon,
  CalendarDaysIcon,
  UserGroupIcon,
  AtSymbolIcon,
  CheckCircleIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline'

const tools = [
  {
    title: 'One Page Site Builder',
    description: 'Create stunning one-page websites quickly with our drag-and-drop builder',
    Icon: GlobeAltIcon,
    route: '/tools/site-builder',
    stats: '12 sites created',
  },
  {
    title: 'AI Proposal Writer',
    description: 'Generate professional proposals using AI-powered content creation',
    Icon: DocumentTextIcon,
    route: '/tools/proposal-writer',
    stats: '47 proposals generated',
  },
  {
    title: 'Calendar Content Planner',
    description: 'Plan and schedule your content calendar with intelligent suggestions',
    Icon: CalendarDaysIcon,
    route: '/tools/content-planner',
    stats: '156 posts planned',
  },
  {
    title: 'HR Leave Tracker',
    description: 'Manage employee leave requests and track balances efficiently',
    Icon: UserGroupIcon,
    route: '/tools/hr-leave',
    stats: '23 requests pending',
  },
  {
    title: 'Email Signature',
    description: 'Create professional email signatures with your branding',
    Icon: AtSymbolIcon,
    route: '/tools/email-signature',
    stats: '8 templates created',
  },
  {
    title: 'Onboarding Checklist',
    description: 'Streamline employee onboarding with customizable checklists',
    Icon: CheckCircleIcon,
    route: '/tools/onboarding',
    stats: '15 checklists active',
  },
  {
    title: 'AI Post Generator',
    description: 'Generate engaging social media posts using AI technology',
    Icon: CpuChipIcon,
    route: '/tools/ai-post-generator',
    stats: '89 posts generated',
  },
]

export function DashboardHome() {
  const pageRef = usePageEnter()
  const toolsRef = useRevealList()

  const { data: healthStatus, isLoading } = useQuery({
    queryKey: queryKeys.health,
    queryFn: () => http.get('/health'),
    retry: 1,
    refetchInterval: 30000, // Check every 30 seconds
  })

  return (
    <div ref={pageRef} className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Welcome to Group7 Tools Hub</h1>
        <p className="text-gray-600 dark:text-gray-300 mt-2 text-sm sm:text-base">
          Your comprehensive suite of productivity tools to streamline your workflow.
        </p>
      </div>

      {/* API Status */}
      <div className="flex items-center space-x-3 bg-white dark:bg-cyber-dark rounded-lg border border-gray-200 dark:border-primary-300 p-3 sm:p-4 shadow-soft">
        <div className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${
          isLoading
            ? 'bg-warning-400 animate-pulse'
            : healthStatus
              ? 'bg-success-400'
              : 'bg-accent-400'
        }`} />
        <span className={`text-sm font-medium ${
          isLoading
            ? 'text-warning-700 dark:text-warning-300'
            : healthStatus
              ? 'text-success-700 dark:text-success-300'
              : 'text-accent-700 dark:text-accent-300'
        }`}>
          {isLoading ? 'Checking API connection...' : healthStatus ? '✓ API Connected' : '✗ API Not reachable'}
        </span>
        <span className="text-xs text-gray-500 dark:text-gray-400 hidden sm:inline">
          Backend Status
        </span>
      </div>

      {/* Tools Grid */}
      <div>
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4 sm:mb-6">Available Tools</h2>
        <div ref={toolsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {tools.map((tool) => (
            <ToolCard key={tool.route} {...tool} />
          ))}
        </div>
      </div>
    </div>
  )
}
