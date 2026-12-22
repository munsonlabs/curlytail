<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseIcon, EditorSegmented, ProseCode } from '@curlytail/pegboard'
import samples from 'virtual:docs-samples'
import LandingSection from './LandingSection.vue'
import LandingWidget from './LandingWidget.vue'

const STEPS = [
  {
    value: 'widget',
    short: 'Widget',
    title: 'A widget is JSON',
    line: 'A tree of blocks reading your data, with a look for each width and for dark.',
  },
  { value: 'kit', short: 'Kit', title: 'Give Curlytail your kit', line: 'Your data as sources, and your own components as blocks.' },
  { value: 'studio', short: 'Studio', title: 'Edit in the studio', line: 'On a canvas drawn with your kit, the AI beside it.' },
  { value: 'live', short: 'Live', title: 'Draw what’s live', line: 'Publish, and your app draws it as it runs, with no release.' },
]
const STUDIO = [
  { icon: 'i-lucide-mouse-pointer-click', text: 'Pick a block on a canvas drawn with your kit, and bind it to your data.' },
  { icon: 'i-lucide-monitor-smartphone', text: 'Give it a look for each width, and for dark.' },
  { icon: 'i-lucide-sparkles', text: 'Ask the AI for a change, checked against your kit before you keep it.' },
  { icon: 'i-lucide-send', text: 'Publish when it’s ready: until then every change is a draft.' },
]
const SEGMENTS = STEPS.map(({ value, short }, at) => ({ value, label: `${at + 1} ${short}` }))

const chosen = ref('widget')
const shown = (value: string) => chosen.value === value || undefined
</script>

<template>
  <LandingSection
    eyebrow="How it works"
    title="From your components to what’s live"
    description="Four steps, and after the first three your widgets change without a release of your app."
  >
    <div class="landing-steps">
      <div role="radiogroup" aria-label="The steps" class="landing-steps-list">
        <button
          v-for="(step, at) in STEPS"
          :key="step.value"
          type="button"
          role="radio"
          :aria-checked="chosen === step.value"
          class="landing-steps-item"
          @click="chosen = step.value"
        >
          <span class="landing-steps-number">{{ at + 1 }}</span>
          <span class="landing-steps-words">
            <span class="landing-steps-title">{{ step.title }}</span>
            <span class="landing-steps-line">{{ step.line }}</span>
          </span>
        </button>
      </div>
      <EditorSegmented v-model="chosen" :items="SEGMENTS" label="The steps" fill size="md" class="landing-steps-row" />

      <div class="landing-steps-panels">
        <section :data-shown="shown('widget')" class="landing-steps-panel" aria-label="A widget is JSON">
          <h3 class="landing-steps-panel-title">1. A widget is JSON</h3>
          <LandingWidget />
        </section>

        <section :data-shown="shown('kit')" class="landing-steps-panel" aria-label="Give Curlytail your kit">
          <h3 class="landing-steps-panel-title">2. Give Curlytail your kit</h3>
          <ProseCode v-bind="samples['kit.ts']!" filename="src/kit.ts" />
          <div class="landing-steps-links">
            <BaseButton
              to="/core/concepts/kits-and-sources"
              label="Kits and sources"
              trailing-icon="i-lucide-arrow-right"
              color="neutral"
              variant="link"
            />
          </div>
        </section>

        <section :data-shown="shown('studio')" class="landing-steps-panel landing-steps-panel-filled" aria-label="Edit in the studio">
          <h3 class="landing-steps-panel-title">3. Edit in the studio</h3>
          <div class="landing-steps-studio editor-stage">
            <ul class="landing-steps-studio-list">
              <li v-for="item in STUDIO" :key="item.icon" class="landing-steps-studio-item">
                <BaseIcon :name="item.icon" class="landing-steps-studio-icon" />
                {{ item.text }}
              </li>
            </ul>
            <div class="landing-steps-links">
              <BaseButton
                to="/studio-package/getting-started/introduction"
                label="See the studio"
                trailing-icon="i-lucide-arrow-right"
                color="neutral"
                variant="outline"
              />
            </div>
          </div>
        </section>

        <section :data-shown="shown('live')" class="landing-steps-panel" aria-label="Draw what’s live">
          <h3 class="landing-steps-panel-title">4. Draw what’s live</h3>
          <ProseCode v-bind="samples['RecipePage.vue']!" filename="src/RecipePage.vue" />
          <div class="landing-steps-links">
            <BaseButton to="/core/concepts/libraries" label="Libraries" trailing-icon="i-lucide-arrow-right" color="neutral" variant="link" />
          </div>
        </section>
      </div>
    </div>
  </LandingSection>
</template>

<style scoped>
.landing-steps {
  display: grid;
  gap: 1rem;
}

.landing-steps-list {
  display: none;
  align-content: start;
  gap: 0.375rem;
}

.landing-steps-item {
  display: flex;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: var(--editor-radius-surface);
  color: var(--editor-text-muted);
  text-align: start;
  transition: background-color var(--editor-duration) var(--editor-ease-in-out);
}

.landing-steps-item:hover {
  background: var(--editor-field);
}

.landing-steps-item:focus-visible {
  outline: 2px solid var(--editor-primary);
  outline-offset: 2px;
}

.landing-steps-item[aria-checked='true'] {
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
  color: var(--editor-text);
}

.landing-steps-number {
  display: grid;
  flex: none;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  border: 1px solid var(--editor-border-strong);
  border-radius: 50%;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--editor-text);
}

.landing-steps-item[aria-checked='true'] .landing-steps-number {
  border-color: var(--editor-primary);
  background: var(--editor-primary);
  color: var(--editor-text-inverted);
}

.landing-steps-words {
  display: grid;
  gap: 0.125rem;
}

.landing-steps-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--editor-text);
}

.landing-steps-line {
  font-size: 0.8125rem;
}

/* Every step in one cell, the tallest setting its height, so switching moves nothing; only the chosen one shows. */
.landing-steps-panels {
  display: grid;
  min-width: 0;
}

.landing-steps-panel {
  display: grid;
  grid-area: 1 / 1;
  align-content: start;
  gap: 0.75rem;
  min-width: 0;
}

.landing-steps-panel-filled {
  align-content: stretch;
}

.landing-steps-panel:not([data-shown]) {
  visibility: hidden;
}

.landing-steps-panel-title {
  display: none;
}

.landing-steps-studio {
  display: grid;
  align-content: center;
  gap: 1.25rem;
  padding: 2rem;
  border-radius: var(--editor-radius-surface);
  box-shadow: var(--editor-shadow);
}

.landing-steps-studio-list {
  display: grid;
  gap: 0.875rem;
}

.landing-steps-studio-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9375rem;
}

.landing-steps-studio-icon {
  flex: none;
  width: 1.125rem;
  height: 1.125rem;
  color: var(--editor-primary);
}

.landing-steps-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

@media (min-width: 56rem) {
  .landing-steps {
    grid-template-columns: 17rem minmax(0, 1fr);
    gap: 2rem;
  }

  .landing-steps-list {
    display: grid;
  }

  .landing-steps-row {
    display: none;
  }
}

/* Without a script nothing switches: every step shows, one under another, each with its title. */
@media (scripting: none) {
  .landing-steps {
    grid-template-columns: minmax(0, 1fr);
  }

  .landing-steps-list,
  .landing-steps-row {
    display: none;
  }

  .landing-steps-panels {
    gap: 2rem;
  }

  .landing-steps-panel {
    grid-area: auto;
  }

  .landing-steps-panel:not([data-shown]) {
    visibility: visible;
  }

  .landing-steps-panel-title {
    display: block;
    font-size: 1.0625rem;
    font-weight: 600;
  }
}
</style>
