import { useLocation } from 'react-router-dom'
import { ThemeToggle } from '../ui/ThemeToggle'

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/tools/site-builder': 'One Page Site Builder',
  '/tools/proposal-writer': 'AI Proposal Writer',
  '/tools/content-planner': 'Calendar Content Planner',
  '/tools/hr-leave': 'HR Leave Tracker',
  '/tools/email-signature': 'Email Signature',
  '/tools/onboarding': 'Onboarding Checklist',
  '/tools/ai-post-generator': 'AI Post Generator',
}

export function Topbar() {
  const location = useLocation()
  const currentTitle = pageTitles[location.pathname] || 'Dashboard'

  return (
    <div className="h-16 bg-white dark:bg-gradient-to-r dark:from-cyber-dark dark:to-cyber-black border-b border-gray-200 dark:border-primary-300 flex items-center justify-between px-4 sm:px-6 shadow-soft">
      <div className="hidden md:block">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{currentTitle}</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">Manage and optimize your workflow</p>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-4">
        {/* Search placeholder */}
        <div className="relative hidden sm:block">
          <input
            type="text"
            placeholder="Search tools..."
            className="w-48 lg:w-64 pl-10 pr-4 py-2 border border-gray-300 dark:border-primary-300 rounded-lg bg-white dark:bg-cyber-dark text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-400 dark:focus:ring-primary-400 focus:border-primary-400 dark:focus:border-primary-400 transition-all duration-200 text-sm"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-4 w-4 text-primary-400 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* User avatar placeholder */}
        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-primary-500 to-primary-600 dark:from-primary-500 dark:to-primary-600 rounded-full flex items-center justify-center shadow-soft hover:shadow-elevated transition-shadow duration-200 cursor-pointer">
          <span className="text-xs sm:text-sm font-bold text-white">JD</span>
        </div>
      </div>
    </div>
  )
}
