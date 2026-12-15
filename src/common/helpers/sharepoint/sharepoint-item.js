import { config } from '../../../config.js'
import { addItem } from '../../connectors/sharepoint/sharepoint.js'
import { escapeHtml, escapeMarkdown } from '../escape-text.js'

/** @import {
 *   Application,
 *   ApplicationData,
 *   NameAnswer,
 *   AddressAnswer,
 * } from '../data-extract/application.js'
 */

/**
 * @param {Application} application
 * @param {string} reference
 */
export const createSharepointItem = async (application, reference) => {
  const payload = fields(application.data, reference)
  return addItem(payload)
}

/**
 * @param {ApplicationData} applicationData
 * @param {string} reference
 */
export const fields = (applicationData, reference) => {
  return generatePayloadFromKeyFacts(applicationData, reference)
}

/**
 * Generates SharePoint payload using keyFacts data
 * @param {ApplicationData} applicationData
 * @param {string} reference
 */
const generatePayloadFromKeyFacts = (applicationData, reference) => {
  const { keyFacts } = applicationData

  if (!keyFacts) {
    return null
  }

  const originAddress = /** @type {AddressAnswer['value']} */ (
    keyFacts.originAddress?.value
  )
  const destinationAddress = /** @type {AddressAnswer['value']} */ (
    keyFacts.destinationAddress?.value
  )
  const originKeeperName = /** @type {NameAnswer['value']} */ (
    keyFacts.originKeeperName?.value
  )
  const destinationKeeperName = /** @type {NameAnswer['value']} */ (
    keyFacts.destinationKeeperName?.value
  )

  const sanitizedAdditionalInfo = escapeMarkdown(
    escapeHtml(/** @type {string} */ (keyFacts.additionalInformation?.value))
  )

  const originName = originKeeperName
    ? `${originKeeperName.firstName} ${originKeeperName.lastName}`
    : null

  const destinationName = destinationKeeperName
    ? `${destinationKeeperName.firstName} ${destinationKeeperName.lastName}`
    : null

  const applicationSubmittedBy =
    keyFacts.movementDirection?.value === 'on'
      ? 'Owner/Keeper - Destination'
      : 'Owner/Keeper - Origin'

  const { folderPath, siteName, siteBaseUrl } = config.get('sharepoint')
  const supportingMaterialPath = `/sites/${siteName}/Supporting Materials/${folderPath}/${reference}`
  const supportingMaterialLink = `${siteBaseUrl}/sites/${siteName}/Supporting%20Materials/Forms/AllItems.aspx?id=${encodeURIComponent(supportingMaterialPath)}`
  const SupportingMaterial = `<a href=${supportingMaterialLink} target="_blank">Supporting Material</a>`

  return {
    Application_x0020_Reference_x002: reference,
    Title: keyFacts.requesterCph?.value,
    Office: 'Polwhele',
    MethodofReceipt: 'Digital (Automatically Receipted)',
    ApplicationSubmittedby: applicationSubmittedBy,
    Name: originName,
    FirstlineofAddress: originAddress?.addressLine1,
    Licence: keyFacts.licenceType?.value,
    Notes: sanitizedAdditionalInfo,
    OriginCPH: keyFacts.originCph?.value,
    DestinationAddress_x0028_FirstLi: destinationAddress?.addressLine1,
    DestinationCPH: keyFacts.destinationCph?.value,
    Destination_x0020_Name: destinationName,
    NumberofCattle: /** @type {number} */ (
      keyFacts.numberOfCattle?.value
    )?.toString(),
    SupportingMaterial
  }
}
