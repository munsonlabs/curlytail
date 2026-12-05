<script setup lang="ts">
import { EditorSurface, TokensEditor, type Token } from '@munsonlabs/pegboard'

const TOKENS: Token[] = [
  { name: 'accent', group: 'Colours' },
  { name: 'radius', group: 'Shape' },
  { name: 'padding', group: 'Space' },
]
const THEME = { '--accent': '#2563eb', '--text': '#18181b', '--card-fill': '#ffffff', '--radius': '12px', '--padding': '1rem' }
const CHANGED = { '--accent': '#c2410c' }
</script>

<template>
  <div class="tokens-preview">
    <article class="tokens-preview-card" :style="{ ...THEME, ...CHANGED }">
      <h4 class="tokens-preview-title">Night trains are back</h4>
      <p class="tokens-preview-body">Sleepers across Europe.</p>
      <span class="tokens-preview-link">Read the story</span>
    </article>
    <EditorSurface float class="tokens-preview-editor">
      <TokensEditor :model-value="CHANGED" :tokens="TOKENS" :base="THEME" :key-of="(name) => `--${name}`" scope="the card" />
    </EditorSurface>
  </div>
</template>

<style scoped>
.tokens-preview {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}
.tokens-preview-card {
  display: grid;
  gap: 0.375rem;
  width: 11rem;
  padding: var(--padding);
  border-radius: var(--radius);
  background: var(--card-fill);
  box-shadow: var(--editor-shadow);
  color: var(--text);
}
.tokens-preview-title {
  font-size: 1.125rem;
}
.tokens-preview-body {
  font-size: 0.8125rem;
}
.tokens-preview-link {
  color: var(--accent);
  font-weight: 600;
  font-size: 0.8125rem;
}
.tokens-preview-editor {
  width: 15rem;
  max-height: 15rem;
  overflow: hidden;
}
</style>
