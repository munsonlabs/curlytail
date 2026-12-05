import { useLabels } from './useLabels'
import { useToaster } from './useToaster'
import type { ScriptDocs } from '../types/docs'
import type { Notify, NotifyColour, Problem } from '../types/feedback'

const FAILED_ICON = 'i-lucide-circle-alert'

const messageOf = (error: unknown) => (error as Problem | null | undefined)?.message

/**
 * Toasts as an editor shows them: `notify(title)` for something done, `notify(title, 'error')` for something that
 * wasn't, and `notify.failed(error, title?)` for what went wrong: its message, or `title` with the message beneath.
 * `notify.failing(title?)` is the same as a function of the error, for a `.catch`. `notify.undoable(title, undo,
 * { description, icon }?)` says something's done with an Undo button on the toast, for what's easy to do by mistake.
 */
export function useNotify(): Notify {
  const toast = useToaster()
  const labels = useLabels()
  const notify = (title: string, color: NotifyColour = 'neutral') =>
    toast.add({ title, color, icon: color === 'error' ? FAILED_ICON : 'i-lucide-check' })
  notify.failed = (error: unknown, title?: string) =>
    toast.add({ ...(title ? { title, description: messageOf(error) } : { title: messageOf(error) }), color: 'error', icon: FAILED_ICON })
  notify.failing = (title?: string) => (error: unknown) => notify.failed(error, title)
  notify.undoable = (title: string, undo: () => unknown, { description, icon = 'i-lucide-check' }: { description?: string; icon?: string } = {}) =>
    toast.add({ title, description, icon, actions: [{ label: labels.value.undo, icon: 'i-lucide-undo-2', onClick: () => void undo() }] })
  return notify
}

/**
 * Copying to the clipboard, said with a toast: `copy(text, title?, { description }?)` answers whether it worked, the
 * toast saying `description` under its title (what was copied, say). A browser that won't (an insecure page, a refused
 * permission) gets the failure as a toast instead.
 */
export function useCopy() {
  const toaster = useToaster()
  const notify = useNotify()
  const labels = useLabels()
  return async function copy(text: string, title = labels.value.copied, { description }: { description?: string } = {}): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text)
      toaster.add({ title, description, icon: 'i-lucide-copy', duration: description ? 3000 : 1500 })
      return true
    } catch (error) {
      notify.failed(error, labels.value.copyFailed)
      return false
    }
  }
}

export const docs: ScriptDocs = {
  useNotify: {
    howItWorks: [
      'A thin layer over `useToaster`: `notify(title)` adds a toast with a tick.',
      '`notify.failed(error, title)` shows the error’s message, under your title if there is one, in red.',
      '`notify.failing(title)` returns a function of the error, so it can be a `.catch` handler as it is.',
      '`notify.undoable(title, undo)` is a toast with one action, Undo, that runs `undo`.',
      '`formatWhen` is the browser’s own `toLocaleString`, with three fixed styles, so dates read the way the reader’s locale writes them.',
      '`useElapsed` keeps a `now` that a one-second timer moves while it’s `running`, and works the time out from that: no timer runs for something finished.',
    ],
    tryIt: 'Each button shows its kind of toast. Undoable has an Undo on it.',
    usage: `<script setup lang="ts">
import { BaseButton, useNotify } from '@munsonlabs/pegboard'

const notify = useNotify()
const remove = () => notify.undoable('Deleted Home', () => notify('Home is back'))
</script>

<template>
  <BaseButton label="Publish" @click="notify('Published')" />
  <BaseButton label="Delete" color="error" variant="soft" @click="remove" />
</template>`,
  },
}
