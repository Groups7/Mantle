import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  HomeIcon,
  GlobeAltIcon,
  DocumentTextIcon,
  CalendarDaysIcon,
  UserGroupIcon,
  AtSymbolIcon,
  CheckCircleIcon,
  CpuChipIcon,
  UserPlusIcon,
} from '@heroicons/react/24/outline'

const menuItems = [

  {
    label: 'Dashboard',
    path: '/',
    icon: HomeIcon,
  },
  {
    label: 'Client Activation',
    path: '/tools/client-activation',
    icon: UserPlusIcon,
  },
  {
    label: 'One Page Site Builder',
    path: '/tools/site-builder',
    icon: GlobeAltIcon,
  },
  {
    label: 'AI Proposal Writer',
    path: '/tools/proposal-writer',
    icon: DocumentTextIcon,
  },
  {
    label: 'Calendar Content Planner',
    path: '/tools/content-planner',
    icon: CalendarDaysIcon,
  },
  {
    label: 'HR Leave Tracker',
    path: '/tools/hr-leave',
    icon: UserGroupIcon,
  },
  {
    label: 'Email Signature',
    path: '/tools/email-signature',
    icon: AtSymbolIcon,
  },
  {
    label: 'Onboarding Checklist',
    path: '/tools/onboarding',
    icon: CheckCircleIcon,
  },
  {
    label: 'AI Post Generator',
    path: '/tools/ai-post-generator',
    icon: CpuChipIcon,
  },
  
]

export function Sidebar() {
  return (
    <div className="w-64 bg-white dark:bg-gradient-to-b dark:from-cyber-black dark:to-cyber-dark border-r border-gray-200 dark:border-primary-300 flex flex-col shadow-soft h-screen fixed left-0 top-0 z-30">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200 dark:border-primary-300 bg-gradient-to-r from-primary-500 to-primary-600">
        <h1 className="text-xl font-bold text-white">Group7 Tools Hub</h1>
        <p className="text-primary-100 text-sm mt-1">Professional Tools Suite</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'sidebar-item group rounded-lg px-3 py-2 transition-all duration-200 flex items-center',
                    isActive
                      ? 'sidebar-active shadow-soft bg-primary-500/20 text-primary-700 dark:text-primary-100 border-l-4 border-primary-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary-500/10 hover:text-primary-700 dark:hover:text-primary-200'
                  )
                }
              >
                <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform duration-200 flex-shrink-0" />
                <span className="font-medium ml-3 truncate">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-primary-300 bg-gray-50 dark:bg-cyber-dark">
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
          © 2025 Group7
        </p>
      </div>
    </div>
  )
}
