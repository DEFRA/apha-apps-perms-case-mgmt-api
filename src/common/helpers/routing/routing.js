import { config } from '../../../config.js'
import { createLogger } from '../logging/logger.js'

/** @import {createApplication} from '../data-extract/data-extract.js' */

const logger = createLogger()

/**
 * Picks the integrations an application goes to, in this order:
 * 1. a country in caseManagementOnlyCountries goes to Case Management only,
 *    while Case Management is enabled
 * 2. a county code in sharepointOnlyCountyCodes stays out of Case Management
 * 3. if both are still enabled, the traffic split for the licence type picks one
 * @param {ReturnType<typeof createApplication>} application
 * @param {string} reference
 * @returns {{ sendToSharepoint: boolean, sendToCaseManagement: boolean }}
 */
export const chooseDestinations = (application, reference) => {
  const featureFlags = config.get('featureFlags')
  const {
    caseManagementOnlyCountries,
    sharepointOnlyCountyCodes,
    trafficSplitting
  } = config.get('routing')

  let sendToSharepoint = featureFlags.sharepointIntegrationEnabled
  let sendToCaseManagement = featureFlags.caseManagementIntegrationEnabled

  if (
    sendToCaseManagement &&
    caseManagementOnlyCountries?.includes(application.country)
  ) {
    logger.info(
      `Application from ${application.country} routed to Case Management only: ${reference}`
    )
    return {
      // Salesforce only, as the routing diagram shows. Still open with the product owner: to send
      // to SharePoint as well, change `false` on the next line to featureFlags.sharepointIntegrationEnabled
      sendToSharepoint: false,
      sendToCaseManagement: true
    }
  }

  if (sharepointOnlyCountyCodes?.includes(application.countyCode)) {
    sendToCaseManagement = false
  }

  if (sendToSharepoint && sendToCaseManagement && application.licenceType) {
    const split = trafficSplitting.find(
      ({ value }) => value === application.licenceType
    )

    if (split) {
      const trafficRoll = Math.random() * 100

      sendToSharepoint = trafficRoll < split.sharepoint
      sendToCaseManagement = !sendToSharepoint
    }
  }

  return { sendToSharepoint, sendToCaseManagement }
}
