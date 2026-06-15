const AUD = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' })

/** Format a number as AUD currency, e.g. formatAud(1234.5) → "$1,234.50". */
export function formatAud(amount: number): string {
  return AUD.format(amount)
}
