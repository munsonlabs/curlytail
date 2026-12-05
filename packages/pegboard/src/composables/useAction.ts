import { reactive } from 'vue'

/**
 * Something a button starts that takes a while (a request, a save): `run` starts it, `running` says it's under way,
 * for the button's `:loading`, and a second `run` while it is does nothing, so pressing twice does it once. Answers
 * what `action` does; a failure is the caller's to show, as it was.
 *
 *   const create = useAction(async () => …)
 *   <BaseButton label="Create" :loading="create.running" @click="create.run" />
 */
export function useAction<Args extends unknown[], Result>(action: (...args: Args) => Result | Promise<Result>) {
  const state = reactive({
    running: false,
    async run(...args: Args): Promise<Result | undefined> {
      if (state.running) return undefined
      state.running = true
      try {
        return await action(...args)
      } finally {
        state.running = false
      }
    },
  })
  return state
}
