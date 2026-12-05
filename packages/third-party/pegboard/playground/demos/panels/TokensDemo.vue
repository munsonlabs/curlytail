<script setup lang="ts">
import { computed, ref } from 'vue'
import { TokensEditor, type Token, type TokenValues } from '@munsonlabs/pegboard'
import { SpecimenRow } from '../../app/specimens'

const TOKENS: Token[] = [
  { name: 'accent', group: 'Colours', description: 'Buttons and links' },
  { name: 'bg', group: 'Colours', description: 'Behind the card' },
  { name: 'text', group: 'Colours' },
  { name: 'card-fill', group: 'Colours', kind: 'gradient', description: 'The card’s own background' },
  { name: 'font-heading', group: 'Type', fallback: 'Georgia, serif' },
  { name: 'title-size', group: 'Type' },
  { name: 'radius', group: 'Shape' },
  { name: 'shadow', group: 'Shape' },
  { name: 'padding', group: 'Space' },
]
const THEME = {
  '--accent': '#2563eb',
  '--bg': '#f4f4f5',
  '--text': '#18181b',
  '--card-fill': 'linear-gradient(180deg, #ffffff 0%, #f4f4f5 100%)',
  '--font-heading': 'Georgia, serif',
  '--title-size': '1.125rem',
  '--radius': '12px',
  '--shadow': '0px 4px 12px 0px rgba(0, 0, 0, 0.15)',
  '--padding': '1rem',
}
const changed = ref<TokenValues>({ '--accent': '#c2410c' })
const look = computed(() => ({ ...THEME, ...changed.value }))
</script>

<template>
  <div class="tokens-demo">
    <SpecimenRow label="A card, drawn with the tokens">
      <div class="tokens-demo-stage" :style="look">
        <article class="tokens-demo-card">
          <h4 class="tokens-demo-title">Night trains are back</h4>
          <p class="tokens-demo-body">Sleepers across Europe, booked a season ahead.</p>
          <a class="tokens-demo-link" href="#tokens" @click.prevent>Read the story</a>
        </article>
      </div>
    </SpecimenRow>
    <SpecimenRow label="The tokens, changed over its own values">
      <TokensEditor
        v-model="changed"
        :tokens="TOKENS"
        :base="THEME"
        :key-of="(name) => `--${name}`"
        :fonts="['Inter', 'Lora', 'Space Grotesk']"
        :swatches="['#2563eb', '#c2410c', '#16a34a', '#18181b', '#ffffff']"
        scope="the card"
        class="tokens-demo-editor"
      />
    </SpecimenRow>
  </div>
</template>

<style scoped>
.tokens-demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  align-items: start;
  gap: 2rem;
  width: min(40rem, 100%);
}
.tokens-demo-stage {
  width: 100%;
  padding: 1.25rem;
  border-radius: 0.75rem;
  background: var(--bg);
  color-scheme: light;
}
.tokens-demo-card {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: var(--padding);
  border-radius: var(--radius);
  background: var(--card-fill);
  box-shadow: var(--shadow);
  color: var(--text);
}
.tokens-demo-title {
  font-family: var(--font-heading);
  font-size: var(--title-size);
}
.tokens-demo-body {
  font-size: 0.8125rem;
}
.tokens-demo-link {
  color: var(--accent);
  font-weight: 600;
}
.tokens-demo-editor {
  width: 100%;
  max-height: 24rem;
  overflow-y: auto;
}
</style>
