import { Application } from './application.js'
import { TbApplication } from './tb-application.js'

/** @import {ApplicationData} from './application.js' */

// Test data constants
const BASE_APPLICATION_DATA = {
  journeyId: 'GET_PERMISSION_TO_MOVE_ANIMALS_UNDER_DISEASE_CONTROLS_TB_ENGLAND',
  sections: []
}

const LICENCE_SECTION_BASE = {
  title: 'Licence Information',
  sectionKey: 'licence',
  questionAnswers: []
}

const EMAIL_ADDRESS_QUESTION = {
  question: 'Email address',
  questionKey: 'emailAddress',
  answer: {
    type: /** @type {'text'} */ ('text'),
    value: 'test@example.com',
    displayText: 'test@example.com'
  }
}

const FULL_NAME_QUESTION = {
  question: 'Full name',
  questionKey: 'fullName',
  answer: {
    type: /** @type {'name'} */ ('name'),
    value: { firstName: 'John', lastName: 'Doe' },
    displayText: 'John Doe'
  }
}

const YOUR_NAME_QUESTION = {
  question: 'Your name',
  questionKey: 'yourName',
  answer: {
    type: /** @type {'name'} */ ('name'),
    value: { firstName: 'Jane', lastName: 'Smith' },
    displayText: 'Jane Smith'
  }
}

const DESTINATION_EMAIL_QUESTION = {
  question: 'Destination email',
  questionKey: 'destinationEmail',
  answer: {
    type: /** @type {'text'} */ ('text'),
    value: 'destination@example.com',
    displayText: 'destination@example.com'
  }
}

describe('TbApplication', () => {
  it('should be an instance of ExoticsApplication', () => {
    const application = new TbApplication(BASE_APPLICATION_DATA)
    expect(application).toBeInstanceOf(TbApplication)
    expect(application).toBeInstanceOf(Application)
  })

  describe('emailAddress', () => {
    it('should return emailAddress when both emailAddress and destinationEmail exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: [
              EMAIL_ADDRESS_QUESTION,
              DESTINATION_EMAIL_QUESTION
            ]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.emailAddress).toBe('test@example.com')
    })

    it('should return destinationEmail when emailAddress does not exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: [DESTINATION_EMAIL_QUESTION]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.emailAddress).toBe('destination@example.com')
    })

    it('should return emailAddress from licence section', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: [EMAIL_ADDRESS_QUESTION]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.emailAddress).toBe('test@example.com')
    })

    it('should return empty string when neither emailAddress nor destinationEmail exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: []
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.emailAddress).toBe('')
    })
  })

  describe('applicantName', () => {
    it('should return yourName when both yourName and fullName exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: [YOUR_NAME_QUESTION, FULL_NAME_QUESTION]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.applicantName).toBe('Jane Smith')
    })

    it('should return fullName when yourName does not exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: [FULL_NAME_QUESTION]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.applicantName).toBe('John Doe')
    })

    it('should return yourName when only yourName exists', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: [YOUR_NAME_QUESTION]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.applicantName).toBe('Jane Smith')
    })

    it('should return empty string when neither yourName nor fullName exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: []
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.applicantName).toBe('')
    })

    it('should return empty string when licence section does not exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: []
      }

      const application = new TbApplication(applicationData)

      expect(application.applicantName).toBe('')
    })
  })

  describe('applicantNameParts', () => {
    it('should return yourName parts when both yourName and fullName exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: [YOUR_NAME_QUESTION, FULL_NAME_QUESTION]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.applicantNameParts).toEqual({
        firstName: 'Jane',
        lastName: 'Smith'
      })
    })

    it('should return fullName parts when yourName does not exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: [FULL_NAME_QUESTION]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.applicantNameParts).toEqual({
        firstName: 'John',
        lastName: 'Doe'
      })
    })

    it('should return undefined when neither yourName nor fullName exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: []
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.applicantNameParts).toBeUndefined()
    })
  })

  describe('isTbRestricted', () => {
    let application

    beforeEach(() => {
      const applicationData = { ...BASE_APPLICATION_DATA }
      application = new TbApplication(applicationData)
    })

    it('should return true for tb-restricted-farm', () => {
      expect(application.isTbRestricted('tb-restricted-farm')).toBe(true)
    })

    it('should return true for other', () => {
      expect(application.isTbRestricted('other')).toBe(true)
    })

    it('should return false for unrestricted-farm', () => {
      expect(application.isTbRestricted('unrestricted-farm')).toBe(false)
    })

    it('should return false for market', () => {
      expect(application.isTbRestricted('market')).toBe(false)
    })

    it('should return false for slaughter', () => {
      expect(application.isTbRestricted('slaughter')).toBe(false)
    })

    it('should return false for unknown premise type', () => {
      expect(application.isTbRestricted('unknown-type')).toBe(false)
    })
  })

  describe('countyCode', () => {
    it('should return the first two digits of the requester CPH', () => {
      /** @type {ApplicationData} */
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        keyFacts: {
          requesterCph: { type: 'text', value: '12/345/6789' }
        }
      }

      const application = new TbApplication(applicationData)

      expect(application.countyCode).toBe('12')
    })

    it('should return the first two digits of the destination CPH for on-farm movements', () => {
      /** @type {ApplicationData} */
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        keyFacts: {
          requesterCph: { type: 'text', value: '98/765/4321' }
        }
      }

      const application = new TbApplication(applicationData)

      expect(application.countyCode).toBe('98')
    })

    it('should return an empty string when the requester CPH is missing', () => {
      const application = new TbApplication(BASE_APPLICATION_DATA)

      expect(application.countyCode).toBe('')
    })
  })

  describe('inheritance from Application class', () => {
    it('should inherit journeyId property from parent Application class', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        journeyId: 'TEST_JOURNEY_ID'
      }

      const application = new TbApplication(applicationData)

      expect(application.journeyId).toBe('TEST_JOURNEY_ID')
    })

    it('should inherit get method from parent Application class', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...LICENCE_SECTION_BASE,
            questionAnswers: [EMAIL_ADDRESS_QUESTION]
          }
        ]
      }

      const application = new TbApplication(applicationData)
      const licenceSection = application.get('licence')

      expect(licenceSection).toBeDefined()
      expect(licenceSection?.get('emailAddress')).toEqual(
        EMAIL_ADDRESS_QUESTION
      )
    })

    it('should return undefined when getting non-existent section', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: []
      }

      const application = new TbApplication(applicationData)

      expect(application.get('nonExistentSection')).toBeUndefined()
    })
  })
})
