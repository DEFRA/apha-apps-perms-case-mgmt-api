import { convictValidateCountyCodeList } from './validate-county-code-list.js'

describe('#convictValidateCountyCodeList', () => {
  describe('coerce', () => {
    test('Should parse a comma-separated list of county codes', () => {
      expect(convictValidateCountyCodeList.coerce('00, 99')).toEqual([
        '00',
        '99'
      ])
    })

    test('Should return an empty array for an empty string', () => {
      expect(convictValidateCountyCodeList.coerce('')).toEqual([])
      expect(convictValidateCountyCodeList.coerce('  ')).toEqual([])
    })
  })

  describe('validate', () => {
    test('With valid two-digit county codes, Should not throw', () => {
      expect(() =>
        convictValidateCountyCodeList.validate(['00', '99'])
      ).not.toThrow()
    })

    test.each([
      ['one-digit code', ['00', '1']],
      ['three-digit code', ['00', '100']],
      ['non-numeric code', ['00', 'A1']],
      ['non-string code', ['00', 12]],
      ['non-array value', '00']
    ])('With a %s, Should throw', (_, value) => {
      expect(() => convictValidateCountyCodeList.validate(value)).toThrow(
        'must be a comma-separated list of county codes (two digits from 00 to 99)'
      )
    })
  })
})
