import { NextRequest } from 'next/server'
import { afterEach, expect, it, vi } from 'vitest'
import { GET } from '../app/api/worker/route'

const findMany = vi.hoisted(() => vi.fn().mockResolvedValue([]))
vi.mock('@/lib/prisma', () => ({ prisma: { job: { findMany } } }))

afterEach(() => {
    vi.unstubAllEnvs()
    findMany.mockClear()
})

it.each([
    ['no header', 'test-secret', undefined],
    ['wrong token', 'test-secret', 'Bearer wrong'],
    ['unset secret', undefined, 'Bearer undefined'],
] as const)('rejects %s before reading jobs', async (_, secret, authorization) => {
    vi.stubEnv('WORKER_SECRET', secret)
    const headers = new Headers()
    if (authorization) headers.set('authorization', authorization)
    const response = await GET(new NextRequest('http://localhost/api/worker', { headers }))

    expect(response.status).toBe(401)
    expect(await response.text()).toBe('')
    expect(findMany).not.toHaveBeenCalled()
})

it('reads jobs with the correct Bearer token', async () => {
    vi.stubEnv('WORKER_SECRET', 'test-secret')
    const response = await GET(new NextRequest('http://localhost/api/worker', {
        headers: { authorization: 'Bearer test-secret' },
    }))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ processed: 0 })
    expect(findMany).toHaveBeenCalledOnce()
})
