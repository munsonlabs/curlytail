import { type Ref, watch } from 'vue'

export function useAccent(accent: Ref<string | undefined>) {
  const root = document.documentElement.style
  watch(
    accent,
    (colour) => {
      if (!colour) return void (root.removeProperty('--editor-primary'), root.removeProperty('--editor-primary-soft'))
      root.setProperty('--editor-primary', colour)
      root.setProperty('--editor-primary-soft', `color-mix(in srgb, ${colour} 12%, transparent)`)
    },
    { immediate: true },
  )
}
