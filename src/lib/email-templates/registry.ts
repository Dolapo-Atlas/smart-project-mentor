import type { ComponentType } from 'react'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
import { template as earlyAccessSignup } from './early-access-signup'
import { template as earlyAccessWelcome } from './early-access-welcome'
import { template as enrolmentConfirmation } from './enrolment-confirmation'
import { template as unlockConfirmation } from './unlock-confirmation'
import { template as purchaseAdminAlert } from './purchase-admin-alert'
import { template as charterNudge } from './charter-nudge'
import { template as accountActivity } from './account-activity'
import { template as walkthroughRegistration } from './walkthrough-registration'
import { template as partnershipEnquiry } from './partnership-enquiry'
import { template as partnershipAcknowledgement } from './partnership-acknowledgement'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'walkthrough-registration': walkthroughRegistration,
  'partnership-enquiry': partnershipEnquiry,
  'partnership-acknowledgement': partnershipAcknowledgement,
  'account-activity': accountActivity,
  'charter-nudge': charterNudge,
  'early-access-signup': earlyAccessSignup,
  'early-access-welcome': earlyAccessWelcome,
  'enrolment-confirmation': enrolmentConfirmation,
  'unlock-confirmation': unlockConfirmation,
  'purchase-admin-alert': purchaseAdminAlert,
}
