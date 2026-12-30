import { expect, it } from 'vitest'
import { shouldDowngradeTerm } from '../lib/flags'

it.each([
    [true, 2, false],
    [true, 3, true],
    [true, 4, true],
    [false, 3, false],
] as const)('approved=%s with %i reports gives downgrade=%s', (approved, count, expected) => {
    expect(shouldDowngradeTerm(approved, count)).toBe(expected)
})
