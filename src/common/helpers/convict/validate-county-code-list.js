export const convictValidateCountyCodeList = {
  name: 'county-code-list',
  validate: (value) => {
    if (
      !Array.isArray(value) ||
      value.some((code) => typeof code !== 'string' || !/^\d{2}$/.test(code))
    ) {
      throw new Error(
        'must be a comma-separated list of county codes (two digits from 00 to 99)'
      )
    }
  },
  coerce: (/** @type {string} */ value) =>
    value.trim() === '' ? [] : value.split(',').map((code) => code.trim())
}
