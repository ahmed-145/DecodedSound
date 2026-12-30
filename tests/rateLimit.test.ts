import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createRateLimiter } from '../lib/rateLimit'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

it('expires individual hits at the exact window boundary without counting rejections', () => {
    const limiter = createRateLimiter({ windowMs: 1000, max: 2 })
    expect(limiter.remaining('a')).toBe(2)
    expect(limiter.check('a')).toBe(true)
    vi.advanceTimersByTime(400)
    expect(limiter.check('a')).toBe(true)
    vi.advanceTimersByTime(599)
    expect(limiter.check('a')).toBe(false)
    expect(limiter.remaining('a')).toBe(0)
    vi.advanceTimersByTime(1)
    expect(limiter.remaining('a')).toBe(1)
    expect(limiter.check('a')).toBe(true)
    expect(limiter.check('a')).toBe(false)
    vi.advanceTimersByTime(400)
    expect(limiter.remaining('a')).toBe(1)
})

it('keeps separate allowances for different keys and instances', () => {
    const options = { windowMs: 1000, max: 1 }
    const limiter = createRateLimiter(options)
    expect(limiter.check('a')).toBe(true)
    expect(limiter.check('a')).toBe(false)
    expect(limiter.check('b')).toBe(true)
    expect(createRateLimiter(options).check('a')).toBe(true)
})

it('retains active hits through the five-minute cleanup', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 1 })
    vi.advanceTimersByTime(290_000)
    limiter.check('a')
    vi.advanceTimersByTime(10_000)
    expect(limiter.check('a')).toBe(false)
    vi.advanceTimersByTime(50_000)
    expect(limiter.check('a')).toBe(true)
})
