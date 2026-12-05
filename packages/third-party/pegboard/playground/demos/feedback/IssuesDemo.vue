<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, EditorPanelHead, EditorSurface, IssueList, type Issue } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const ISSUES: Issue[] = [
  { severity: 'error', message: 'Needs a title.', target: '#headline' },
  { severity: 'error', message: 'This binding reads a field the data doesn’t have.', target: '#byline' },
  { severity: 'warning', message: 'An empty list draws nothing.' },
]
const picked = ref('nothing yet')
const fixed = ref(false)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="States">
      <SpecimenItem label="Errors and a warning">
        <EditorSurface class="issues-demo-panel">
          <EditorPanelHead icon="i-lucide-circle-alert" label="Issues">
            <template #actions>
              <BaseButton size="xs" color="neutral" variant="ghost" :label="fixed ? 'Break it' : 'Fix them'" @click="fixed = !fixed" />
            </template>
          </EditorPanelHead>
          <IssueList
            :items="fixed ? [] : ISSUES"
            none="No problems: it’s good to publish."
            class="issues-demo-list"
            @pick="picked = $event.target ?? 'nothing'"
          />
        </EditorSurface>
      </SpecimenItem>
      <SpecimenItem label="None">
        <EditorSurface class="issues-demo-panel">
          <EditorPanelHead icon="i-lucide-circle-alert" label="Issues" />
          <IssueList :items="[]" none="No problems: it’s good to publish." class="issues-demo-list" />
        </EditorSurface>
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Picked, to show where it is">
      <p class="issues-demo-picked" aria-live="polite">Showing {{ picked }}.</p>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.issues-demo-panel {
  width: 18rem;
}
.issues-demo-list {
  padding: 0.5rem;
}
.issues-demo-picked {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
</style>
