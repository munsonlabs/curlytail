import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed, reactive } from 'vue'

interface ClipChoices {
  liked: Set<string>
  following: Set<string>
  muted: boolean
}

// Kept by the page's context, so every clip and part of one page shares it, and a new page starts afresh.
const choices = new WeakMap<object, ClipChoices>()
const fresh = (): ClipChoices => reactive({ liked: new Set<string>(), following: new Set<string>(), muted: true })

export function clipChoicesOf(context: unknown): ClipChoices {
  if (!context || typeof context !== 'object') return fresh()
  if (!choices.has(context)) choices.set(context, fresh())
  return choices.get(context)!
}

const counted = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

function toggle(set: Set<string>, key: string) {
  if (!key) return
  if (set.has(key)) set.delete(key)
  else set.add(key)
}

export const clipSource = defineSource<Story>({
  id: 'clip',
  label: 'Clip',
  fields: {
    likes: { type: 'string', description: 'Its likes, counted short (12.4K), the reader’s own among them' },
    liked: { type: 'boolean', description: 'The reader liked it' },
    toggleLike: { type: 'action', description: 'Like it, or take the like back' },
    comments: { type: 'string', description: 'Its comments, counted short' },
    sound: { type: 'string', description: 'What plays under it: its sound, else its maker’s original sound' },
    following: { type: 'boolean', description: 'The reader follows who made it' },
    toggleFollow: { type: 'action', description: 'Follow who made it, or stop' },
    muted: { type: 'boolean', description: 'The clips play without sound' },
    toggleMute: { type: 'action', description: 'Turn the clips’ sound on or off' },
  },
  setup: ({ data, context }) => {
    const page = clipChoicesOf(context)
    const id = () => data.value?.id ?? ''
    const maker = () => data.value?.byline ?? ''
    const liked = computed(() => page.liked.has(id()))
    return {
      likes: computed(() => counted.format((data.value?.likes ?? 0) + (liked.value ? 1 : 0))),
      liked,
      toggleLike: () => toggle(page.liked, id()),
      comments: computed(() => counted.format(data.value?.comments ?? 0)),
      sound: computed(() => data.value?.sound ?? (maker() ? `Original sound · ${maker()}` : 'Original sound')),
      following: computed(() => page.following.has(maker())),
      toggleFollow: () => toggle(page.following, maker()),
      muted: computed(() => page.muted),
      toggleMute: () => (page.muted = !page.muted),
    }
  },
})
