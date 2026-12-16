import { computed, reactive, ref, watch } from 'vue'
import type { Kit } from '@curlytail/core'
import { describeSample } from './describeSample'
import { logCalls } from './logCalls'

export interface LoggedCall {
  at: number
  call: string
  blocked?: boolean
}

const LOG_LENGTH = 50

const shown = (arg: unknown) => (arg && typeof arg === 'object' ? describeSample(arg, 0) : JSON.stringify(arg))

export function useReader(kit: () => Kit, given: () => Record<string, unknown> | undefined) {
  const context = reactive<Record<string, unknown>>({ ...given() })
  watch(given, (next) => {
    for (const key of Object.keys(context)) delete context[key]
    Object.assign(context, next)
  })

  const actionsLog = ref<LoggedCall[]>([])
  const log = (entry: Omit<LoggedCall, 'at'>) => (actionsLog.value = [{ at: Date.now(), ...entry }, ...actionsLog.value].slice(0, LOG_LENGTH))
  // Without the app's context there's none to draw with, as in an app that gives none.
  const readerContext = given() ? logCalls(context, (name, args) => log({ call: `${name}(${args.map(shown).join(', ')})` })) : undefined
  const readerKit = computed((): Kit => ({
    ...kit(),
    track: (event) => {
      if (event.type === 'action' && event.blocked)
        log({ call: `${event.action}(${event.arg === undefined ? '' : shown(event.arg)})`, blocked: true })
    },
  }))

  return { context, readerContext, readerKit, actionsLog, clearActionsLog: () => (actionsLog.value = []) }
}
