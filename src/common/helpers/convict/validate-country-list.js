// The values the UI sends in the `country` key fact
const countries = ['England', 'Wales', 'Scotland']

export const convictValidateCountryList = {
  name: 'country-list',
  validate: (value) => {
    if (
      !Array.isArray(value) ||
      value.some((country) => !countries.includes(country))
    ) {
      throw new Error(
        'must be a comma-separated list of countries (England, Wales or Scotland)'
      )
    }
  },
  coerce: (/** @type {string} */ value) =>
    value
      .split(',')
      .map((country) => country.trim())
      .filter(Boolean)
}
