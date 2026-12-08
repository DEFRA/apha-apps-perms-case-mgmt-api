import { Application } from './application.js'
import { TbApplication } from './tb-application.js'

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

const ORIGIN_SECTION_BASE = {
  title: 'Origin Information',
  sectionKey: 'origin',
  questionAnswers: []
}

const DESTINATION_SECTION_BASE = {
  title: 'Destination Information',
  sectionKey: 'destination',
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

const ORIGIN_TYPE_QUESTION = (value, displayText = value) => ({
  question: 'Origin type',
  questionKey: 'originType',
  answer: {
    type: /** @type {'radio'} */ ('radio'),
    value,
    displayText
  }
})

const DESTINATION_TYPE_QUESTION = (value, displayText = value) => ({
  question: 'Destination type',
  questionKey: 'destinationType',
  answer: {
    type: /** @type {'radio'} */ ('radio'),
    value,
    displayText
  }
})

const ON_OFF_FARM_QUESTION = (value, displayText = value) => ({
  question: 'On or off farm',
  questionKey: 'onOffFarm',
  answer: {
    type: /** @type {'radio'} */ ('radio'),
    value,
    displayText
  }
})

const ORIGIN_CPH_QUESTION = (cphNumber) => ({
  question: 'CPH Number',
  questionKey: 'cphNumber',
  answer: {
    type: /** @type {'text'} */ ('text'),
    value: cphNumber,
    displayText: cphNumber
  }
})

const DESTINATION_CPH_QUESTION = (cphNumber) => ({
  question: 'Destination Farm CPH',
  questionKey: 'destinationFarmCph',
  answer: {
    type: /** @type {'text'} */ ('text'),
    value: cphNumber,
    displayText: cphNumber
  }
})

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

    it('should return empty string when licence section does not exist', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: []
      }

      const application = new TbApplication(applicationData)

      expect(application.emailAddress).toBe('')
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

  describe('licenceType', () => {
    it.each([
      {
        description: 'unrestricted origin to restricted destination',
        originType: 'unrestricted-farm',
        destinationType: 'tb-restricted-farm',
        expectedLicenceType: 'TB15'
      },
      {
        description: 'restricted origin to dedicated sale destination',
        originType: 'tb-restricted-farm',
        destinationType: 'dedicated-sale',
        expectedLicenceType: 'TB16e'
      },
      {
        description: 'afu origin to slaughter destination',
        originType: 'afu',
        destinationType: 'slaughter',
        expectedLicenceType: 'TB16e'
      },
      {
        description: 'afu origin to afu destination',
        originType: 'afu',
        destinationType: 'afu',
        expectedLicenceType: 'TB16e'
      },
      {
        description: 'afu origin to afu-or-market destination',
        originType: 'afu',
        destinationType: 'afu-or-market',
        expectedLicenceType: 'TB16e'
      },

      {
        description: 'restricted origin to slaughter destination',
        originType: 'tb-restricted-farm',
        destinationType: 'slaughter',
        expectedLicenceType: 'TB24c'
      },
      {
        description: 'unrestricted origin to unrestricted destination',
        originType: 'market',
        destinationType: 'unrestricted-farm',
        expectedLicenceType: ''
      }
    ])(
      'should return $expectedLicenceType for $description',
      ({ originType, destinationType, expectedLicenceType }) => {
        const applicationData = {
          ...BASE_APPLICATION_DATA,
          sections: [
            {
              ...ORIGIN_SECTION_BASE,
              questionAnswers: [ORIGIN_TYPE_QUESTION(originType)]
            },
            {
              ...DESTINATION_SECTION_BASE,
              questionAnswers: [DESTINATION_TYPE_QUESTION(destinationType)]
            }
          ]
        }

        const application = new TbApplication(applicationData)

        expect(application.licenceType).toBe(expectedLicenceType)
      }
    )

    it('should return empty string when origin section is missing', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...DESTINATION_SECTION_BASE,
            questionAnswers: [DESTINATION_TYPE_QUESTION('tb-restricted-farm')]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.licenceType).toBe('')
    })

    it('should return empty string when destination section is missing', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...ORIGIN_SECTION_BASE,
            questionAnswers: [ORIGIN_TYPE_QUESTION('unrestricted-farm')]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.licenceType).toBe('')
    })
  })

  describe('requesterCph', () => {
    it('should return destination CPH when movement is on farm (to farm)', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...ORIGIN_SECTION_BASE,
            questionAnswers: [
              ON_OFF_FARM_QUESTION('on'),
              ORIGIN_CPH_QUESTION('12/345/6789')
            ]
          },
          {
            ...DESTINATION_SECTION_BASE,
            questionAnswers: [DESTINATION_CPH_QUESTION('98/765/4321')]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.requesterCph).toBe('98/765/4321')
    })

    it('should return origin CPH when movement is off farm (from farm)', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...ORIGIN_SECTION_BASE,
            questionAnswers: [
              ON_OFF_FARM_QUESTION('off'),
              ORIGIN_CPH_QUESTION('12/345/6789')
            ]
          },
          {
            ...DESTINATION_SECTION_BASE,
            questionAnswers: [DESTINATION_CPH_QUESTION('98/765/4321')]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.requesterCph).toBe('12/345/6789')
    })

    it('should return empty string when origin section is missing', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...DESTINATION_SECTION_BASE,
            questionAnswers: [DESTINATION_CPH_QUESTION('98/765/4321')]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.requesterCph).toBe('')
    })

    it('should return empty string when destination section is missing', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...ORIGIN_SECTION_BASE,
            questionAnswers: [
              ON_OFF_FARM_QUESTION('on'),
              ORIGIN_CPH_QUESTION('12/345/6789')
            ]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.requesterCph).toBe('')
    })

    it('should return empty string when CPH numbers are missing', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...ORIGIN_SECTION_BASE,
            questionAnswers: [ON_OFF_FARM_QUESTION('on')]
          },
          {
            ...DESTINATION_SECTION_BASE,
            questionAnswers: []
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.requesterCph).toBe('')
    })

    it('should handle null CPH answer gracefully', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...ORIGIN_SECTION_BASE,
            questionAnswers: [
              ON_OFF_FARM_QUESTION('off'),
              {
                question: 'CPH Number',
                questionKey: 'cphNumber',
                answer: /** @type {any} */ (null)
              }
            ]
          },
          {
            ...DESTINATION_SECTION_BASE,
            questionAnswers: [DESTINATION_CPH_QUESTION('98/765/4321')]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.requesterCph).toBe('')
    })
  })

  describe('countyCode', () => {
    it('should return the first two digits of the requester CPH', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...ORIGIN_SECTION_BASE,
            questionAnswers: [
              ON_OFF_FARM_QUESTION('off'),
              ORIGIN_CPH_QUESTION('12/345/6789')
            ]
          }
        ]
      }

      const application = new TbApplication(applicationData)

      expect(application.countyCode).toBe('12')
    })

    it('should return the first two digits of the destination CPH for on-farm movements', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...ORIGIN_SECTION_BASE,
            questionAnswers: [ON_OFF_FARM_QUESTION('on')]
          },
          {
            ...DESTINATION_SECTION_BASE,
            questionAnswers: [DESTINATION_CPH_QUESTION('98/765/4321')]
          }
        ]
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

  describe('getRadioValue method (indirectly tested)', () => {
    it('should handle missing section gracefully in licenceType calculation', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: []
      }

      const application = new TbApplication(applicationData)

      // This indirectly tests getRadioValue returning empty string for missing sections
      expect(application.licenceType).toBe('')
    })

    it('should handle missing question gracefully in licenceType calculation', () => {
      const applicationData = {
        ...BASE_APPLICATION_DATA,
        sections: [
          {
            ...ORIGIN_SECTION_BASE,
            questionAnswers: [] // Missing originType
          },
          {
            ...DESTINATION_SECTION_BASE,
            questionAnswers: [] // Missing destinationType
          }
        ]
      }

      const application = new TbApplication(applicationData)

      // This indirectly tests getRadioValue returning empty string for missing questions
      expect(application.licenceType).toBe('')
    })
  })
})
