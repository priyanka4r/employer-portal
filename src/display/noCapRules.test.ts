import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Constraint-preservation guard (spec FR-009): the portal holds no FBT cap rules
 * — the salary-packaging service is the sole cap authority. Production source
 * must contain no cap-amount constants, and components must not inline colour
 * literals (colours come from design tokens, not hardcoded hex).
 *
 * Test/fixture files are excluded: cap amounts there are sample API data, not rules.
 */

const SRC = join(process.cwd(), 'src')
const CAP_AMOUNTS = ['9010', '2650', '901000', '265000']
const HEX_COLOUR = /#[0-9a-fA-F]{6}\b/

function productionFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      if (entry === 'test') continue // src/test fixtures + setup
      out.push(...productionFiles(full))
      continue
    }
    if (!/\.(ts|tsx)$/.test(entry)) continue
    if (/\.(test|spec)\.(ts|tsx)$/.test(entry)) continue
    out.push(full)
  }
  return out
}

describe('no cap rules in production source (FR-009)', () => {
  const files = productionFiles(SRC)

  it('contains no hardcoded FBT cap-amount constants', () => {
    const offenders: string[] = []
    for (const f of files) {
      const text = readFileSync(f, 'utf8')
      for (const amount of CAP_AMOUNTS) {
        if (new RegExp(`\\b${amount}\\b`).test(text)) offenders.push(`${f}: ${amount}`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('components contain no inline hex colour literals (use design tokens)', () => {
    const offenders: string[] = []
    for (const f of files) {
      if (!f.includes(`${join('src', 'components')}`) && !f.includes(`${join('src', 'pages')}`)) continue
      const text = readFileSync(f, 'utf8')
      if (HEX_COLOUR.test(text)) offenders.push(f)
    }
    expect(offenders).toEqual([])
  })
})
