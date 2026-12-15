import { createSharepointItem, fields } from './sharepoint-item.js'
import * as sharepoint from '../../connectors/sharepoint/sharepoint.js'
import { spyOnConfig } from '../../test-helpers/config.js'
import { createApplication } from '../data-extract/data-extract.js'

/** @import { ApplicationData, SectionData, TBKeyFacts } from '../data-extract/application.js' */

const journeyId =
  'GET_PERMISSION_TO_MOVE_ANIMALS_UNDER_DISEASE_CONTROLS_TB_ENGLAND'
const reference = 'TB-1234-ABCD'

describe('createSharepointItem', () => {
  const mockAddItem = jest
    .spyOn(sharepoint, 'addItem')
    .mockResolvedValue(undefined)

  const application = createApplication({
    journeyId,
    sections: [],
    keyFacts: {
      requesterCph: { type: 'text', value: '12/123/1234' },
      licenceType: { type: 'text', value: 'TB16' },
      numberOfCattle: { type: 'number', value: 42 }
    }
  })

  beforeEach(() => {
    mockAddItem.mockClear()
    spyOnConfig('sharepoint', {
      siteName: 'DemoSite',
      folderPath: 'Digital Applications/Test/TB25',
      siteBaseUrl: 'https://sometenant.sharepoint.com'
    })
  })

  afterAll(jest.restoreAllMocks)

  it('should send fields derived from the application key facts', async () => {
    await createSharepointItem(application, reference)

    expect(mockAddItem).toHaveBeenCalledTimes(1)
    expect(mockAddItem).toHaveBeenCalledWith(
      expect.objectContaining({
        Application_x0020_Reference_x002: reference,
        Title: '12/123/1234',
        Licence: 'TB16',
        NumberofCattle: '42'
      })
    )
  })

  it('should propagate errors from the sharepoint connector', async () => {
    const error = new Error('Item creation failed')
    mockAddItem.mockRejectedValueOnce(error)

    await expect(createSharepointItem(application, reference)).rejects.toThrow(
      'Item creation failed'
    )
  })
})

describe('fields', () => {
  const siteName = 'DemoSite'
  const folderPath = 'Digital Applications/Test/TB25'
  const siteBaseUrl = 'https://sometenant.sharepoint.com'
  const originCphNumber = '12/123/1234'
  const destinationCphNumber = '98/987/9876'
  const firstName = 'Bob'
  const lastName = 'Barry'
  const originAddressLine1 = '1 the road'
  const destinationAddressLine1 = '2 the street'
  const additionalInfoText = 'Animals require special handling'

  /**
   * @param {Partial<TBKeyFacts>} [overrides]
   * @returns {TBKeyFacts}
   */
  const createKeyFacts = (overrides = {}) => ({
    licenceType: { type: 'text', value: 'TB24c' },
    movementDirection: { type: 'text', value: 'off' },
    additionalInformation: { type: 'text', value: additionalInfoText },
    numberOfCattle: { type: 'number', value: 62 },
    originCph: { type: 'text', value: originCphNumber },
    destinationCph: { type: 'text', value: destinationCphNumber },
    requesterCph: { type: 'text', value: originCphNumber },
    originAddress: {
      type: 'address',
      value: {
        addressLine1: originAddressLine1,
        addressTown: 'Townhamlet',
        addressPostcode: 'AA10 1AA'
      }
    },
    destinationAddress: {
      type: 'address',
      value: {
        addressLine1: destinationAddressLine1,
        addressTown: 'Cityville',
        addressPostcode: 'ZZ09 9ZZ'
      }
    },
    originKeeperName: {
      type: 'name',
      value: { firstName, lastName }
    },
    ...overrides
  })

  /**
   * @param {TBKeyFacts} keyFacts
   * @param {SectionData[]} [sections]
   * @returns {ApplicationData}
   */
  const createApplication = (keyFacts, sections = []) => ({
    journeyId,
    sections,
    keyFacts
  })

  const configureSharepoint = () =>
    spyOnConfig('sharepoint', { siteName, folderPath, siteBaseUrl })

  const sharepointPath = `/sites/${siteName}/Supporting Materials/${folderPath}/${reference}`
  const supportingMaterialLink = `${siteBaseUrl}/sites/${siteName}/Supporting%20Materials/Forms/AllItems.aspx?id=${encodeURIComponent(sharepointPath)}`
  const supportingMaterial = `<a href=${supportingMaterialLink} target="_blank">Supporting Material</a>`

  afterAll(jest.restoreAllMocks)

  it('should construct fields from key facts for an off-farm application', () => {
    configureSharepoint()
    const application = createApplication(createKeyFacts(), [
      {
        sectionKey: 'origin',
        title: 'Movement origin',
        questionAnswers: [
          {
            question: 'Legacy origin CPH',
            questionKey: 'cphNumber',
            answer: { type: 'text', value: 'legacy CPH', displayText: '' }
          }
        ]
      }
    ])

    expect(fields(application, reference)).toEqual({
      Application_x0020_Reference_x002: reference,
      Title: originCphNumber,
      Office: 'Polwhele',
      MethodofReceipt: 'Digital (Automatically Receipted)',
      ApplicationSubmittedby: 'Owner/Keeper - Origin',
      Name: `${firstName} ${lastName}`,
      FirstlineofAddress: originAddressLine1,
      Licence: 'TB24c',
      Notes: additionalInfoText,
      OriginCPH: originCphNumber,
      DestinationCPH: destinationCphNumber,
      Destination_x0020_Name: null,
      DestinationAddress_x0028_FirstLi: destinationAddressLine1,
      NumberofCattle: '62',
      SupportingMaterial: supportingMaterial
    })
  })

  it('should map destination requester and keeper key facts for an on-farm application', () => {
    configureSharepoint()
    const destinationFirstName = 'Alice'
    const destinationLastName = 'Jones'
    const application = createApplication(
      createKeyFacts({
        movementDirection: { type: 'text', value: 'on' },
        requesterCph: { type: 'text', value: destinationCphNumber },
        destinationKeeperName: {
          type: 'name',
          value: {
            firstName: destinationFirstName,
            lastName: destinationLastName
          }
        }
      })
    )

    const result = fields(application, reference)
    expect(result).toEqual(
      expect.objectContaining({
        Title: destinationCphNumber,
        ApplicationSubmittedby: 'Owner/Keeper - Destination',
        Name: `${firstName} ${lastName}`,
        Destination_x0020_Name: `${destinationFirstName} ${destinationLastName}`
      })
    )
  })

  it('should convert the number of cattle key fact to a string', () => {
    configureSharepoint()
    const application = createApplication(
      createKeyFacts({
        numberOfCattle: { type: 'number', value: 50 }
      })
    )

    expect(fields(application, reference)?.NumberofCattle).toBe('50')
  })

  it('should escape HTML and markdown in additional information', () => {
    configureSharepoint()
    const application = createApplication(
      createKeyFacts({
        additionalInformation: {
          type: 'text',
          value: 'Line <one> & *two*'
        }
      })
    )

    expect(fields(application, reference)?.Notes).toBe(
      'Line &lt;one&gt; &amp; \\*two\\*'
    )
  })

  it('should return null for name and cattle fields when their key facts are missing', () => {
    configureSharepoint()
    const application = createApplication({
      movementDirection: { type: 'text', value: 'on' }
    })

    const result = fields(application, reference)
    expect(result).toEqual(
      expect.objectContaining({
        Name: null,
        Destination_x0020_Name: null,
        NumberofCattle: undefined
      })
    )
  })

  it('should return null when key facts are missing', () => {
    /** @type {ApplicationData} */
    const application = { journeyId, sections: [] }

    expect(fields(application, reference)).toBeNull()
  })
})
