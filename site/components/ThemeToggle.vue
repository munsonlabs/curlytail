<script setup>
import { ref } from 'vue'

const KEY = 'curlytail-tutorial:theme'

/** Light, dark, or the system's: the choice kept in this browser, and set on the page as `data-theme`. */
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? 'auto'
  } catch {
    return 'auto'
  }
}
const theme = ref(read())
const apply = (value) => {
  if (value === 'auto') document.documentElement.removeAttribute('data-theme')
  else document.documentElement.setAttribute('data-theme', value)
}
apply(theme.value)

const NEXT = { auto: 'dark', dark: 'light', light: 'auto' }
const LABEL = { auto: 'System', dark: 'Dark', light: 'Light' }
const ICON = { auto: '◐', dark: '☾', light: '☀' }

function cycle() {
  theme.value = NEXT[theme.value]
  apply(theme.value)
  try {
    localStorage.setItem(KEY, theme.value)
  } catch {
    // Kept for this visit only.
  }
}
</script>

<template>
  <button type="button" class="theme" :title="`Theme: ${LABEL[theme]}`" @click="cycle">
    <span aria-hidden="true">{{ ICON[theme] }}</span>
    <span class="theme-label">{{ LABEL[theme] }}</span>
  </button>
</template>

<style scoped>
.theme {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 999px;
  padding: 0.25rem 0.75rem;
  font-size: 0.8rem;
  color: var(--muted);
}
.theme:hover {
  color: var(--text);
}
</style>
