<script setup lang="ts">
import { ref } from 'vue'
import { AddCard, BaseButton, BaseDropdownMenu, BaseEmpty, BaseSkeleton, PreviewCard, StatusDot } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const opened = ref('')
const MENU = [[{ label: 'Duplicate', icon: 'i-lucide-copy' }], [{ label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const }]]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A widget, and what's done to it">
      <SpecimenItem label="Its status and actions">
        <PreviewCard title="Article card" description="article-card" class="preview-card-demo" @open="opened = 'Article card'">
          <article class="preview-card-demo-story">
            <span class="preview-card-demo-kicker">Transport</span>
            <strong>Rail strike called off after late-night talks</strong>
            <p>Unions accepted a revised offer just after 2am.</p>
          </article>
          <template #status><StatusDot color="success">Live</StatusDot></template>
          <template #actions>
            <BaseButton icon="i-lucide-history" size="xs" color="neutral" variant="ghost" aria-label="Its versions" />
          </template>
        </PreviewCard>
      </SpecimenItem>
      <SpecimenItem label="A ⋯ menu">
        <PreviewCard title="Harbour Times" class="preview-card-demo" :scale="0.45" @open="opened = 'Harbour Times'">
          <template #description><code>harbour</code> · 12 widgets</template>
          <article class="preview-card-demo-story">
            <strong>Ferries back on the hour</strong>
            <p>The crossing reopened at noon.</p>
          </article>
          <template #menu>
            <BaseDropdownMenu :items="MENU" :content="{ align: 'end' }">
              <BaseButton icon="i-lucide-ellipsis" size="xs" color="neutral" variant="ghost" aria-label="More for Harbour Times" />
            </BaseDropdownMenu>
          </template>
        </PreviewCard>
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Its stage as it is">
      <SpecimenItem label="Loading">
        <PreviewCard title="Briefing" description="briefing" class="preview-card-demo">
          <template #stage><BaseSkeleton class="preview-card-demo-loading" /></template>
        </PreviewCard>
      </SpecimenItem>
      <SpecimenItem label="Nothing to draw yet">
        <PreviewCard title="Quote" description="quote" class="preview-card-demo" @open="opened = 'Quote'">
          <template #stage>
            <BaseEmpty variant="none" size="sm" icon="i-lucide-square-dashed" title="No sample for this one yet" class="preview-card-demo-empty">
              <template #actions>
                <BaseButton label="Make one" icon="i-lucide-sparkles" size="xs" color="neutral" variant="soft" @click="opened = 'Make one'" />
              </template>
            </BaseEmpty>
          </template>
        </PreviewCard>
      </SpecimenItem>
      <SpecimenItem label="Only to look at">
        <PreviewCard title="Sparkline" description="1 file, 2.9 KB" plain class="preview-card-demo">
          <template #stage><div class="preview-card-demo-stage">A line of numbers, drawn as it is</div></template>
          <template #status><StatusDot color="success">Loaded</StatusDot></template>
        </PreviewCard>
      </SpecimenItem>
      <SpecimenItem label="Making another">
        <AddCard label="New library" description="A set of widgets an app loads" class="preview-card-demo" @click="opened = 'New library'" />
      </SpecimenItem>
    </SpecimenRow>
    <p class="preview-card-demo-said" aria-live="polite">{{ opened ? `Opened ${opened}` : 'Open a card' }}</p>
  </SpecimenSheet>
</template>

<style scoped>
.preview-card-demo {
  width: 16rem;
}
.preview-card-demo-story {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 1rem;
  border-radius: 1rem;
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow-lg);
  font-size: 0.9375rem;
}
.preview-card-demo-kicker {
  color: var(--editor-primary);
  font-size: 0.75rem;
}
.preview-card-demo-loading {
  position: absolute;
  inset: 0;
  border-radius: 0;
}
.preview-card-demo-stage {
  display: grid;
  height: 100%;
  padding: 1.25rem;
  place-items: center;
  color: var(--editor-text-muted);
  font-size: 0.8125rem;
  text-align: center;
}
.preview-card-demo-empty {
  height: 100%;
}
.preview-card-demo-said {
  color: var(--editor-text-muted);
  font-size: 0.8125rem;
}
</style>
