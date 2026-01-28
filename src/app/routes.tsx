import { Outlet, createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { DashboardHome } from '@/pages/dashboard/DashboardHome'
import { SiteBuilderDashboard } from '@/features/site-builder/pages/SiteBuilderDashboard'
import { CreateSiteWizard } from '@/features/site-builder/pages/CreateSiteWizard'
import { SiteBuilderEditor } from '@/features/site-builder/pages/SiteBuilderEditor'
import { SitePreview } from '@/features/site-builder/pages/SitePreview'
import { ProposalWriterDashboard } from '@/features/proposal-writer/pages/ProposalWriterDashboard'
import { CreateProposal } from '@/features/proposal-writer/pages/CreateProposal'
import { ProposalDetail } from '@/features/proposal-writer/pages/ProposalDetail'
import { ProposalEdit } from '@/features/proposal-writer/pages/ProposalEdit'
import { ContentPlannerDashboard } from '@/features/content-planner/pages/ContentPlannerDashboard'
import { CreatePost } from '@/features/content-planner/pages/CreatePost'
import { HrLeaveDashboard } from '@/features/hr-leave/pages/HrLeaveDashboard'
import { EmailSignatureDashboard } from '@/features/email-signature/pages/EmailSignatureDashboard'
import { OnboardingDashboard } from '@/features/onboarding/pages/OnboardingDashboard'
import { AiPostGeneratorDashboard } from '@/features/ai-post-generator/pages/AiPostGeneratorDashboard'
import { ClientActivationDashboard } from '@/features/client-activation/pages/ClientActivationDashboard'
import { CreateClient } from '@/features/client-activation/pages/CreateClient'
import { EditClient } from '@/features/client-activation/pages/EditClient'
import { ClientChat } from '@/features/client-activation/pages/ClientChat'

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
        element: <Outlet />,
        children: [
          {
            index: true,
            element: <SiteBuilderDashboard />,
          },
          {
            path: 'new',
            element: <CreateSiteWizard />,
          },
          {
            path: ':siteId/builder',
            element: <SiteBuilderEditor />,
          },
          {
            path: ':siteId/preview',
            element: <SitePreview />,
          },
        ],
      },
      {
        path: 'tools/proposal-writer',
        element: <Outlet />,
        children: [
          {
            index: true,
            element: <ProposalWriterDashboard />,
          },
          {
            path: 'new',
            element: <CreateProposal />,
          },
          {
            path: ':proposalId',
            element: <ProposalDetail />,
          },
          {
            path: ':proposalId/edit',
            element: <ProposalEdit />,
          },
        ],
      },
      {
        path: 'tools/content-planner',
        element: <Outlet />,
        children: [
          {
            index: true,
            element: <ContentPlannerDashboard />,
          },
          {
            path: 'new',
            element: <CreatePost />,
          },
        ],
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
      {
        path: 'tools/client-activation',
        element: <Outlet />,
        children: [
          {
            index: true,
            element: <ClientActivationDashboard />,
          },
          {
            path: 'new',
            element: <CreateClient />,
          },
          {
            path: ':clientId/edit',
            element: <EditClient />,
          },
          {
            path: ':clientId/generate',
            element: <ClientChat />,
          },
        ],
      },
    ],
  },
])
