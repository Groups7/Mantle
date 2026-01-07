import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { DashboardHome } from '@/pages/dashboard/DashboardHome'
import { SiteBuilderDashboard } from '@/features/site-builder/pages/SiteBuilderDashboard'
import { ProposalWriterDashboard } from '@/features/proposal-writer/pages/ProposalWriterDashboard'
import { ContentPlannerDashboard } from '@/features/content-planner/pages/ContentPlannerDashboard'
import { HrLeaveDashboard } from '@/features/hr-leave/pages/HrLeaveDashboard'
import { EmailSignatureDashboard } from '@/features/email-signature/pages/EmailSignatureDashboard'
import { OnboardingDashboard } from '@/features/onboarding/pages/OnboardingDashboard'
import { AiPostGeneratorDashboard } from '@/features/ai-post-generator/pages/AiPostGeneratorDashboard'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <DashboardHome />,
      },
      {
        path: 'tools/site-builder',
        element: <SiteBuilderDashboard />,
      },
      {
        path: 'tools/proposal-writer',
        element: <ProposalWriterDashboard />,
      },
      {
        path: 'tools/content-planner',
        element: <ContentPlannerDashboard />,
      },
      {
        path: 'tools/hr-leave',
        element: <HrLeaveDashboard />,
      },
      {
        path: 'tools/email-signature',
        element: <EmailSignatureDashboard />,
      },
      {
        path: 'tools/onboarding',
        element: <OnboardingDashboard />,
      },
      {
        path: 'tools/ai-post-generator',
        element: <AiPostGeneratorDashboard />,
      },
    ],
  },
])
