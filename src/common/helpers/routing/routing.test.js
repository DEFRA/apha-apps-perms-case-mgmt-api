import { chooseDestinations } from './routing.js'
import { createApplication } from '../data-extract/data-extract.js'
import { TbApplication } from '../data-extract/tb-application.js'
import { spyOnConfigMany } from '../../test-helpers/config.js'
import { config } from '../../../config.js'

/** @import {SectionData} from '../data-extract/application.js' */

const mockLoggerInfo = jest.fn()
jest.mock('../logging/logger.js', () => ({
  createLogger: () => ({
    info: (...args) => mockLoggerInfo(...args)
  })
}))

const reference = 'TB-AAAA-BBBB'

const SHAREPOINT_ONLY = { sendToSharepoint: true, sendToCaseManagement: false }
const CASE_MANAGEMENT_ONLY = {
  sendToSharepoint: false,
  sendToCaseManagement: true
}
const BOTH = { sendToSharepoint: true, sendToCaseManagement: true }
const NEITHER = { sendToSharepoint: false, sendToCaseManagement: false }

const bothIntegrationsEnabled = {
  sharepointIntegrationEnabled: true,
  caseManagementIntegrationEnabled: true
}

/** @type {SectionData} */
const originSectionInCounty12 = {
  title: 'Origin Information',
  sectionKey: 'origin',
  questionAnswers: [
    {
      question: 'On or off farm',
      questionKey: 'onOffFarm',
      answer: { type: 'radio', value: 'off', displayText: 'Off' }
    },
    {
      question: 'CPH Number',
      questionKey: 'cphNumber',
      answer: {
        type: 'text',
        value: '12/345/6789',
        displayText: '12/345/6789'
      }
    }
  ]
}

/**
 * A TB application, with a `country` key fact only when one is given
 * @param {{ country?: string, inCounty12?: boolean }} [options]
 */
const tbApplication = ({ country, inCounty12 = false } = {}) =>
  createApplication({
    journeyId:
      'GET_PERMISSION_TO_MOVE_ANIMALS_UNDER_DISEASE_CONTROLS_TB_ENGLAND',
    sections: inCounty12 ? [originSectionInCounty12] : [],
    keyFacts: country ? { country: { type: 'text', value: country } } : {}
  })

/**
 * @param {object} [options]
 * @param {object} [options.featureFlags]
 * @param {string[]} [options.caseManagementOnlyCountries]
 * @param {string[]} [options.sharepointOnlyCountyCodes]
 * @param {object[]} [options.trafficSplitting]
 */
const setConfig = ({
  featureFlags = bothIntegrationsEnabled,
  caseManagementOnlyCountries = [],
  sharepointOnlyCountyCodes = [],
  trafficSplitting = []
} = {}) =>
  spyOnConfigMany({
    featureFlags,
    routing: {
      caseManagementOnlyCountries,
      sharepointOnlyCountyCodes,
      trafficSplitting
    }
  })

const splitRollingSharepoint = [
  { value: 'TB15', sharepoint: 100, salesforce: 0 }
]

describe('chooseDestinations', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest
      .spyOn(TbApplication.prototype, 'licenceType', 'get')
      .mockReturnValue('TB15')
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe('feature flags', () => {
    it.each([
      [true, false, SHAREPOINT_ONLY],
      [false, true, CASE_MANAGEMENT_ONLY],
      [true, true, BOTH],
      [false, false, NEITHER]
    ])(
      'with SharePoint %s and Case Management %s and no split, should return %j',
      (
        sharepointIntegrationEnabled,
        caseManagementIntegrationEnabled,
        want
      ) => {
        setConfig({
          featureFlags: {
            sharepointIntegrationEnabled,
            caseManagementIntegrationEnabled
          }
        })

        expect(chooseDestinations(tbApplication(), reference)).toEqual(want)
      }
    )
  })

  describe('county codes', () => {
    it('should keep applications from SharePoint-only county codes out of Case Management', () => {
      setConfig({ sharepointOnlyCountyCodes: ['12'] })

      expect(
        chooseDestinations(tbApplication({ inCounty12: true }), reference)
      ).toEqual(SHAREPOINT_ONLY)
    })
  })

  describe('traffic splitting', () => {
    it.each([
      [59, 60, SHAREPOINT_ONLY],
      [60, 60, CASE_MANAGEMENT_ONLY],
      [0, 0, CASE_MANAGEMENT_ONLY],
      [99, 100, SHAREPOINT_ONLY],
      [100, 100, CASE_MANAGEMENT_ONLY]
    ])(
      'should route a roll of %i with a %i%% SharePoint split to %j',
      (trafficRoll, sharepointPercentage, want) => {
        jest.spyOn(Math, 'random').mockReturnValue(trafficRoll / 100)
        setConfig({
          trafficSplitting: [
            {
              value: 'TB15',
              sharepoint: sharepointPercentage,
              salesforce: 100 - sharepointPercentage
            }
          ]
        })

        expect(chooseDestinations(tbApplication(), reference)).toEqual(want)
      }
    )
  })

  describe('countries set to Case Management only', () => {
    it.each(['Wales', 'Scotland'])(
      'should send %s applications to Case Management only, even when the traffic split rolls SharePoint',
      (country) => {
        jest.spyOn(Math, 'random').mockReturnValue(0)
        setConfig({
          caseManagementOnlyCountries: ['Wales', 'Scotland'],
          trafficSplitting: splitRollingSharepoint
        })

        expect(
          chooseDestinations(tbApplication({ country }), reference)
        ).toEqual(CASE_MANAGEMENT_ONLY)
        expect(mockLoggerInfo).toHaveBeenCalledWith(
          `Application from ${country} routed to Case Management only: ${reference}`
        )
      }
    )

    it.each(['Wales', 'Scotland'])(
      'should send %s applications to Case Management only, even when their county code is SharePoint only',
      (country) => {
        setConfig({
          caseManagementOnlyCountries: ['Wales', 'Scotland'],
          sharepointOnlyCountyCodes: ['12']
        })

        expect(
          chooseDestinations(
            tbApplication({ country, inCounty12: true }),
            reference
          )
        ).toEqual(CASE_MANAGEMENT_ONLY)
      }
    )

    it.each(['Wales', 'Scotland'])(
      'should route %s applications as before with the default, empty, list of countries',
      (country) => {
        setConfig({
          caseManagementOnlyCountries: config.default(
            'routing.caseManagementOnlyCountries'
          )
        })

        expect(
          chooseDestinations(tbApplication({ country }), reference)
        ).toEqual(BOTH)
      }
    )

    it.each(['Wales', 'Scotland'])(
      'should send %s applications to SharePoint when Case Management is disabled',
      (country) => {
        setConfig({
          featureFlags: {
            sharepointIntegrationEnabled: true,
            caseManagementIntegrationEnabled: false
          },
          caseManagementOnlyCountries: ['Wales', 'Scotland']
        })

        expect(
          chooseDestinations(tbApplication({ country }), reference)
        ).toEqual(SHAREPOINT_ONLY)
      }
    )

    it.each([
      ['England', ['Wales', 'Scotland']],
      [undefined, ['Wales', 'Scotland']],
      ['Scotland', ['Wales']],
      ['Wales', []]
    ])(
      'should apply the traffic split to an application from %s when the list is %j',
      (country, caseManagementOnlyCountries) => {
        jest.spyOn(Math, 'random').mockReturnValue(0)
        setConfig({
          caseManagementOnlyCountries,
          trafficSplitting: splitRollingSharepoint
        })

        expect(
          chooseDestinations(tbApplication({ country }), reference)
        ).toEqual(SHAREPOINT_ONLY)
      }
    )

    it('should keep England applications in SharePoint-only counties out of Case Management', () => {
      setConfig({
        caseManagementOnlyCountries: ['Wales', 'Scotland'],
        sharepointOnlyCountyCodes: ['12']
      })

      expect(
        chooseDestinations(
          tbApplication({ country: 'England', inCounty12: true }),
          reference
        )
      ).toEqual(SHAREPOINT_ONLY)
    })

    it('should route a non-TB application with no country as before', () => {
      setConfig({
        caseManagementOnlyCountries: ['Wales', 'Scotland'],
        sharepointOnlyCountyCodes: ['12']
      })
      const application = createApplication({
        journeyId:
          'GET_PERMISSION_TO_MOVE_ANIMALS_UNDER_DISEASE_CONTROLS_EXOTICS',
        sections: []
      })

      expect(chooseDestinations(application, reference)).toEqual(BOTH)
    })
  })
})
