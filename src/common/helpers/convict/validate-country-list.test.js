import { convictValidateCountryList } from './validate-country-list.js'

describe('#convictValidateCountryList', () => {
  describe('coerce', () => {
    test('Should parse a comma-separated list of countries', () => {
      expect(convictValidateCountryList.coerce('Wales, Scotland')).toEqual([
        'Wales',
        'Scotland'
      ])
    })

    test('Should return an empty array for an empty string', () => {
      expect(convictValidateCountryList.coerce('')).toEqual([])
      expect(convictValidateCountryList.coerce('  ')).toEqual([])
    })

    test('Should ignore empty entries from stray commas', () => {
      expect(convictValidateCountryList.coerce('Wales,, Scotland,')).toEqual([
        'Wales',
        'Scotland'
      ])
    })
  })

  describe('validate', () => {
    test('With the countries the UI sends, Should not throw', () => {
      expect(() =>
        convictValidateCountryList.validate(['England', 'Wales', 'Scotland'])
      ).not.toThrow()
    })

    test('With an empty list, Should not throw', () => {
      expect(() => convictValidateCountryList.validate([])).not.toThrow()
    })

    test.each([
      ['lower-case country', ['Wales', 'scotland']],
      ['country the UI never sends', ['Wales', 'Northern Ireland']],
      ['non-string country', ['Wales', 1]],
      ['non-array value', 'Wales']
    ])('With a %s, Should throw', (_, value) => {
      expect(() => convictValidateCountryList.validate(value)).toThrow(
        'must be a comma-separated list of countries (England, Wales or Scotland)'
      )
    })
  })
})
