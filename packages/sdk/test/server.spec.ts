import { describe, expect, it } from 'vite-plus/test'
import { ServerError, bodyOf, knownLibrary, libraryOf } from '@curlytail/sdk/server'

const sent = (body: string) => new Request('https://studio.example.com/api/libraries', { method: 'POST', body })

const store = { has: async (id: string) => ['news', 'news.player'].includes(id) }

describe('answering a request', () => {
  it('reads its JSON body, nothing as {}, and answers 400 with a sentence for one that isn’t JSON', async () => {
    expect(await bodyOf(sent('{"id":"news"}'))).toEqual({ id: 'news' })
    expect(await bodyOf(sent(''))).toEqual({})
    await expect(bodyOf(sent('{ nope'))).rejects.toEqual(expect.objectContaining({ status: 400, message: 'Send JSON: the body isn’t.' }))
  })

  it('answers 404 naming a library that isn’t in the store, and the id of one that is', async () => {
    expect(libraryOf({ params: { library: 'news' } })).toBe('news')
    expect(await knownLibrary({ params: { library: 'news' }, store })).toBe('news')
    expect(await knownLibrary({ params: { library: 'news.player' }, store })).toBe('news.player')
    for (const library of ['sport', 'News', '../news'])
      await expect(knownLibrary({ params: { library }, store })).rejects.toEqual(new ServerError(`No library "${library}" here.`, 404))
    await expect(knownLibrary({ params: { library: 'news.player' }, store }, { webviews: false })).rejects.toHaveProperty('status', 404)
  })

  it('makes an error the API answers with its status, 400 unless it says', () => {
    expect(new ServerError('Bad id.').status).toBe(400)
    expect(new ServerError('Taken.', 409)).toMatchObject({ name: 'ServerError', status: 409, message: 'Taken.' })
  })
})
