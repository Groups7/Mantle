import { useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { gsap } from '@/animations/gsap'
import { usePageEnter } from '@/animations/hooks/usePageEnter'
import { useHoverLift } from '@/animations/hooks/useHoverLift'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { siteBuilderApi } from '@/features/site-builder/api/siteBuilder.api'
import { queryKeys } from '@/services/queryKeys'
import { WizardStepHeader } from '@/features/site-builder/components/WizardStepHeader'
import { StepBasicInfo } from '@/features/site-builder/components/StepBasicInfo'
import { StepTemplate, TemplateOption } from '@/features/site-builder/components/StepTemplate'
import { StepBranding } from '@/features/site-builder/components/StepBranding'
import type { CreateSitePayload, SiteGoal, TemplateKey } from '@/types/domain'

const hexColorRegex = /^#([0-9a-fA-F]{6})$/

const basicInfoSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters.'),
  goal: z.enum(['LEAD_GEN', 'BOOKING', 'WHATSAPP', 'CALL', 'INFO'], {
    message: 'Select a goal.',
  }),
  description: z.string().min(10, 'Please describe your website in at least 10 characters.'),
})

const templateSchema = z.object({
  templateKey: z.enum(['LEAD_GEN', 'PORTFOLIO', 'AGENCY', 'EVENT', 'RESTAURANT'], {
    message: 'Select a template to continue.',
  }),
})

const brandingSchema = z.object({
  logoUrl: z.string().optional(),
  primaryColor: z.string().regex(hexColorRegex, 'Enter a valid hex color.'),
  secondaryColor: z.string().regex(hexColorRegex, 'Enter a valid hex color.'),
  fontFamily: z.string().min(2, 'Choose a font.'),
})

const templates: TemplateOption[] = [
  {
    key: 'LEAD_GEN',
    title: 'Lead Gen Landing',
    description: 'Conversion-focused layout with strong CTA blocks.',
    sections: ['Hero', 'Social Proof', 'CTA', 'FAQ'],
  },
  {
    key: 'PORTFOLIO',
    title: 'Portfolio Showcase',
    description: 'Highlight work with galleries and case studies.',
    sections: ['Hero', 'Projects', 'Testimonials', 'Contact'],
  },
  {
    key: 'AGENCY',
    title: 'Agency Pitch',
    description: 'Position your services with a premium feel.',
    sections: ['Services', 'Process', 'Team', 'CTA'],
  },
  {
    key: 'EVENT',
    title: 'Event Promo',
    description: 'Promote events with schedules and speakers.',
    sections: ['Hero', 'Agenda', 'Speakers', 'Tickets'],
  },
  {
    key: 'RESTAURANT',
    title: 'Restaurant Menu',
    description: 'Showcase dishes, hours, and reservations.',
    sections: ['Hero', 'Menu', 'Gallery', 'Reserve'],
  },
]

const steps = [
  {
    title: 'Basic Info',
    description: 'Name your site and define its primary goal.',
  },
  {
    title: 'Choose Template',
    description: 'Select a template that matches your intent.',
  },
  {
    title: 'Branding',
    description: 'Add your logo, colors, and typography.',
  },
]

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')

const defaultFormState: CreateSitePayload = {
  name: '',
  slug: '',
  goal: 'LEAD_GEN',
  description: '',
  templateKey: 'LEAD_GEN',
  branding: {
    logoUrl: '',
    primaryColor: '#2563eb',
    secondaryColor: '#0ea5e9',
    fontFamily: 'Open Sans',
  },
}

type StepErrors = Record<string, string[] | undefined>

const emptyErrors: StepErrors = {}

interface StepValidationResult {
  isValid: boolean
  errors: StepErrors
}

const getStepValidation = (stepIndex: number, formState: CreateSitePayload): StepValidationResult => {
  if (stepIndex === 0) {
    const result = basicInfoSchema.safeParse(formState)
    return {
      isValid: result.success,
      errors: result.success ? emptyErrors : (result.error.flatten().fieldErrors as StepErrors),
    }
  }

  if (stepIndex === 1) {
    const result = templateSchema.safeParse({ templateKey: formState.templateKey })
    return {
      isValid: result.success,
      errors: result.success ? emptyErrors : (result.error.flatten().fieldErrors as StepErrors),
    }
  }

  const result = brandingSchema.safeParse(formState.branding)
  return {
    isValid: result.success,
    errors: result.success ? emptyErrors : (result.error.flatten().fieldErrors as StepErrors),
  }
}

export function CreateSiteWizard() {
  const pageRef = usePageEnter()
  const contentRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [stepIndex, setStepIndex] = useState(0)
  const [formState, setFormState] = useState<CreateSitePayload>(defaultFormState)
  const [attemptedSteps, setAttemptedSteps] = useState<Record<number, boolean>>({})
  const primaryActionRef = useHoverLift() as RefObject<HTMLButtonElement>

  const validation = useMemo(
    () => getStepValidation(stepIndex, formState),
    [stepIndex, formState]
  )

  const showErrors = useMemo(() => {
    if (attemptedSteps[stepIndex]) return true
    if (stepIndex === 0) {
      return Boolean(formState.name || formState.description)
    }
    if (stepIndex === 2) {
      return (
        Boolean(formState.branding.logoUrl) ||
        !hexColorRegex.test(formState.branding.primaryColor) ||
        !hexColorRegex.test(formState.branding.secondaryColor)
      )
    }
    return false
  }, [attemptedSteps, stepIndex, formState])

  const mutation = useMutation({
    mutationFn: siteBuilderApi.createSite,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.siteBuilder.sites() })
      try {
        localStorage.setItem(
          `site-builder:${response.item.id}:draft`,
          JSON.stringify(formState)
        )
      } catch {
        // Ignore storage issues (privacy mode or storage limits).
      }
      navigate(`/tools/site-builder/${response.item.id}/builder`, {
        state: {
          justCreated: true,
          siteName: response.item.name,
        },
      })
    },
  })

  // Auto-generate slug from name
  useEffect(() => {
    setFormState((prev) => ({
      ...prev,
      slug: slugify(prev.name),
    }))
  }, [formState.name])

  const animateStepChange = (nextStep: number) => {
    const container = contentRef.current
    if (!container) {
      setStepIndex(nextStep)
      return
    }

    gsap.to(container, {
      opacity: 0,
      y: -12,
      duration: 0.2,
      ease: 'power2.out',
      onComplete: () => {
        setStepIndex(nextStep)
        gsap.fromTo(
          container,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
        )
      },
    })
  }

  const handleNext = () => {
    if (!validation.isValid) {
      setAttemptedSteps((prev) => ({ ...prev, [stepIndex]: true }))
      return
    }
    animateStepChange(stepIndex + 1)
  }

  const handleBack = () => {
    if (stepIndex === 0) return
    animateStepChange(stepIndex - 1)
  }

  const handleSubmit = () => {
    if (!validation.isValid) {
      setAttemptedSteps((prev) => ({ ...prev, [stepIndex]: true }))
      return
    }

    const payload: CreateSitePayload = {
      ...formState,
      description: formState.description?.trim() ? formState.description.trim() : undefined,
      branding: {
        ...formState.branding,
        logoUrl: formState.branding.logoUrl?.trim()
          ? formState.branding.logoUrl.trim()
          : undefined,
      },
    }

    mutation.mutate(payload)
  }

  const handleBasicInfoChange = (field: 'name' | 'goal' | 'description', value: string) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleTemplateChange = (value: TemplateKey) => {
    setFormState((prev) => ({
      ...prev,
      templateKey: value,
    }))
  }

  const handleBrandingChange = (
    field: 'logoUrl' | 'primaryColor' | 'secondaryColor' | 'fontFamily',
    value: string
  ) => {
    setFormState((prev) => ({
      ...prev,
      branding: {
        ...prev.branding,
        [field]: value,
      },
    }))
  }

  const currentStep = steps[stepIndex]
  const isLastStep = stepIndex === steps.length - 1
  const isDisabled = !validation.isValid || mutation.isPending

  return (
    <div ref={pageRef} className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Site</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Build a new one-page site in a few guided steps.
          </p>
        </div>
        <Button type="button" variant="ghost" onClick={() => navigate('/tools/site-builder')}>
          Cancel
        </Button>
      </div>

      <Card className="bg-white dark:bg-cyber-dark border-gray-200 dark:border-primary-300">
        <div className="space-y-6">
          <WizardStepHeader
            step={stepIndex + 1}
            totalSteps={steps.length}
            title={currentStep.title}
            description={currentStep.description}
          />

          <div ref={contentRef}>
            {stepIndex === 0 && (
              <StepBasicInfo
                values={{
                  name: formState.name,
                  goal: formState.goal as SiteGoal,
                  description: formState.description ?? '',
                }}
                onChange={handleBasicInfoChange}
                errors={{
                  name: validation.errors.name?.[0],
                  goal: validation.errors.goal?.[0],
                  description: validation.errors.description?.[0],
                }}
                showErrors={showErrors}
              />
            )}

            {stepIndex === 1 && (
              <StepTemplate
                templates={templates}
                selectedKey={formState.templateKey}
                onSelect={handleTemplateChange}
                error={validation.errors.templateKey?.[0]}
                showErrors={showErrors}
              />
            )}

            {stepIndex === 2 && (
              <StepBranding
                values={{
                  logoUrl: formState.branding.logoUrl ?? '',
                  primaryColor: formState.branding.primaryColor,
                  secondaryColor: formState.branding.secondaryColor,
                  fontFamily: formState.branding.fontFamily,
                }}
                onChange={handleBrandingChange}
                errors={{
                  logoUrl: validation.errors.logoUrl?.[0],
                  primaryColor: validation.errors.primaryColor?.[0],
                  secondaryColor: validation.errors.secondaryColor?.[0],
                  fontFamily: validation.errors.fontFamily?.[0],
                }}
                showErrors={showErrors}
              />
            )}
          </div>

          {mutation.isError && (
            <div className="rounded-lg border border-accent-200 bg-accent-50 px-4 py-3 text-sm text-accent-700">
              {mutation.error instanceof Error
                ? mutation.error.message
                : 'Something went wrong while creating the site.'}
            </div>
          )}

          <div className="flex items-center justify-between">
            <Button type="button" variant="secondary" onClick={handleBack} disabled={stepIndex === 0}>
              Back
            </Button>
            {!isLastStep ? (
              <Button ref={primaryActionRef} type="button" onClick={handleNext} disabled={isDisabled}>
                Next
              </Button>
            ) : (
              <Button ref={primaryActionRef} type="button" onClick={handleSubmit} disabled={isDisabled}>
                {mutation.isPending ? 'Generating...' : 'Generate'}
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
