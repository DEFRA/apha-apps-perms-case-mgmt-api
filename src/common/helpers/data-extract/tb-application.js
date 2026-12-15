import { Application } from './application.js'

/**
 * @import {RadioAnswer, TextAnswer, Name} from './application.js'
 */

export class TbApplication extends Application {
  referencePrefix = 'TB'
  configKey = 'tb'

  get emailAddress() {
    const section = this.get('licence')
    const destinationEmail =
      section?.get('destinationEmail')?.answer.displayText
    const emailAddress = section?.get('emailAddress')?.answer.displayText
    return emailAddress || destinationEmail || ''
  }

  /** @returns {Name | undefined} */
  get applicantNameParts() {
    const section = this.get('licence')
    return /** @type {Name | undefined} */ (
      section?.get('yourName')?.answer.value ||
        section?.get('fullName')?.answer.value
    )
  }

  get applicantName() {
    const { firstName, lastName } = this.applicantNameParts ?? {}
    return firstName || lastName
      ? `${firstName ?? ''} ${lastName ?? ''}`.trim()
      : ''
  }

  isTbRestricted(premesisType) {
    return ['tb-restricted-farm', 'other'].includes(premesisType)
  }

  /**
   * @private
   * @param {string} questionKey
   * @param {string} sectionKey
   * @returns {string}
   */
  getRadioValue(questionKey, sectionKey) {
    return (
      /** @type {RadioAnswer} */ (
        this.get(sectionKey)?.get(questionKey)?.answer
      )?.value || ''
    )
  }

  get originType() {
    return this.getRadioValue('originType', 'origin')
  }

  get destinationType() {
    return this.getRadioValue('destinationType', 'destination')
  }

  get isOriginRestricted() {
    return this.isTbRestricted(this.originType)
  }

  get isOriginUnrestricted() {
    return ['market', 'unrestricted-farm'].includes(this.originType)
  }

  get isDestinationRestricted() {
    return this.isTbRestricted(this.destinationType)
  }

  /**
   * Gets the county code from the CPH number (first two digits)
   */
  get countyCode() {
    return this.requesterCph?.substring(0, 2) ?? ''
  }
}
