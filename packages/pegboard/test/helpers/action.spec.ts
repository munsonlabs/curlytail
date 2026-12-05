import { describe, expect, it } from 'vite-plus/test'
import { useAction } from '@/composables/useAction'

function later() {
  let settle: { resolve: (value?: unknown) => void; reject: (reason?: unknown) => void } | undefined
  const promise = new Promise((resolve, reject) => (settle = { resolve, reject }))
  return { promise, ...settle! }
}

describe('an action a button starts', () => {
  it('says it’s running until it’s done, and answers what it did', async () => {
    const done = later()
    const create = useAction(() => done.promise)
    const result = create.run()
    expect(create.running).toBe(true)
    done.resolve('made')
    expect(await result).toBe('made')
    expect(create.running).toBe(false)
  })

  it('does nothing when pressed again while it’s running', async () => {
    const done = later()
    let calls = 0
    const create = useAction(() => (calls++, done.promise))
    void create.run()
    expect(await create.run()).toBeUndefined()
    done.resolve()
    expect(calls).toBe(1)
  })

  it('stops running when it fails, the failure left to the caller', async () => {
    const create = useAction(async () => {
      throw new Error('No server')
    })
    await expect(create.run()).rejects.toThrow('No server')
    expect(create.running).toBe(false)
  })

  it('passes on what it’s run with', async () => {
    const remove = useAction(async (id: string) => `gone ${id}`)
    expect(await remove.run('news')).toBe('gone news')
  })
})
