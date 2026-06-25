/**
 * Build a human-readable, multi-line address string from a record.
 *
 * `map` maps address parts to record field keys, e.g.
 *   { street: 'billingStreet', city: 'billingCity', state: 'billingState',
 *     postalCode: 'billingPostalCode', country: 'billingCountry' }
 *
 * Empty parts are skipped, producing:
 *   <street>
 *   <line2>
 *   <city>, <state> <postalCode>
 *   <country>
 */
export function formatAddress(record, map = {}) {
  if (!record) return ''
  const get = (key) => (key ? String(record[key] ?? '').trim() : '')

  const street = get(map.street)
  const line2 = get(map.line2)
  const city = get(map.city)
  const state = get(map.state)
  const postalCode = get(map.postalCode)
  const country = get(map.country)

  const regionLine = [city, [state, postalCode].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ')

  return [street, line2, regionLine, country].filter(Boolean).join('\n')
}
