import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Unmount React trees between tests so the DOM is clean.
afterEach(() => {
  cleanup()
})
