// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { ACCEPT_PROGRESS, isProgressStream, NDJSON, readAnswer } from '../../src/own-login/readAnswer'
import { jsonRoutes } from '../../src/own-login/local/jsonRoutes'

/** A response whose body arrives in `chunks`, cut wherever they're cut. */
const streamed = (chunks: string[], type = NDJSON) =>
  new Response(
    new ReadableStream({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(new TextEncoder().encode(chunk))
        controller.close()
      },
    }),
    { headers: { 'content-type': type } },
  )

describe('readAnswer', () => {
  it('hears each step as it comes, then gives the answer, however the lines are cut', async () => {
    const heard: unknown[] = []
    const response = streamed(['{"progress":{"step":"Read', 'ing"}}\n\n{"progress":{"step":"Writing"}}\n{"ans', 'wer":{"done":true}}\n'])
    expect(await readAnswer(response, (progress) => heard.push(progress.step))).toEqual({ done: true })
    expect(heard).toEqual(['Reading', 'Writing'])
  })

  it('gives an answer that is nothing, and one on a last line with no line break', async () => {
    expect(await readAnswer(streamed(['{"answer":null}\n']))).toBe(null)
    expect(await readAnswer(streamed(['{"answer":1}']))).toBe(1)
  })

  it('throws what the stream says went wrong, or that it stopped', async () => {
    await expect(readAnswer(streamed(['{"error":"It broke"}\n']))).rejects.toThrow('It broke')
    await expect(readAnswer(streamed(['{"progress":{"step":"Reading"}}\n']), () => {})).rejects.toThrow('It stopped before it answered.')
    await expect(readAnswer(streamed([]), undefined, 'Nothing came back.')).rejects.toThrow('Nothing came back.')
  })

  it('reads what jsonRoutes writes, to a request that accepts progress', async () => {
    const app = jsonRoutes({
      '/api/slow': (body, signal, progress) => {
        progress({ step: 'Reading' })
        return { done: true }
      },
    })
    const response = await app.request('/api/slow', {
      method: 'POST',
      body: '{}',
      headers: { 'content-type': 'application/json', accept: ACCEPT_PROGRESS },
    })
    expect(isProgressStream(response)).toBe(true)
    const heard: unknown[] = []
    expect(await readAnswer(response, (progress) => heard.push(progress.step))).toEqual({ done: true })
    expect(heard).toEqual(['Reading'])
  })

  it('tells a plain JSON answer from a stream', () => {
    expect(isProgressStream(Response.json({}))).toBe(false)
  })
})
