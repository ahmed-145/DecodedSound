import { expect, it, vi } from 'vitest'
import { translateLyrics } from '../lib/ai'
import fixture from './fixtures/groq.synthetic.json'

const create = vi.hoisted(() => vi.fn())
vi.mock('groq-sdk', () => ({
    default: class {
        chat = { completions: { create } }
    },
}))

it('preserves line order, flagged terms, unflagged lines and confidence', async () => {
    create.mockResolvedValueOnce(fixture)
    const result = await translateLyrics('sample')
    expect(result.lineByLine).toEqual([
        { original: 'Wag vir my by die hoek', translation: 'Wait for me at the corner', flaggedTerms: ['Wag'] },
        { original: 'Die mandem kom', translation: 'My friends are coming', flaggedTerms: ['mandem'] },
        { original: 'Ons gaan huis toe', translation: 'We are going home', flaggedTerms: [] },
    ])
    expect(result.overallConfidence).toBe(0.94)
    expect(result.genreConfidence).toBe(0.88)
})

it('extracts the JSON object from a fenced response', async () => {
    const content = '~~~json\n' + fixture.choices[0].message.content + '\n~~~'
    create.mockResolvedValueOnce({ choices: [{ message: { content } }] })
    expect((await translateLyrics('sample')).lineByLine).toHaveLength(3)
})

it.each([{ choices: [] }, { choices: [{ message: { content: '{bad}' } }] }])(
    'rejects missing or malformed JSON %#', async response => {
        const log = vi.spyOn(console, 'error').mockImplementation(() => {})
        try {
            create.mockResolvedValueOnce(response)
            await expect(translateLyrics('sample')).rejects.toThrow('could not parse AI response')
        } finally {
            log.mockRestore()
        }
    }
)
