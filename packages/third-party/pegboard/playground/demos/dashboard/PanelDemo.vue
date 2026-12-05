<script setup lang="ts">
import { ref } from 'vue'
import {
  BaseBreadcrumb,
  BaseButton,
  BaseTabs,
  DashboardGroup,
  DashboardNavbar,
  DashboardPanel,
  DashboardToolbar,
  type DashboardVariant,
} from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const MESSAGES = ['Welcome aboard', 'Your invoice', 'Weekly digest', 'A new comment', 'Password changed', 'Team invite']
const VIEWS = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
]
const view = ref('all')
const picked = ref(MESSAGES[0])
const VARIANTS: { variant: DashboardVariant; label: string }[] = [
  { variant: 'floating', label: 'Floating, the default: a list that resizes beside the page; double-click its edge to put it back' },
  { variant: 'inset', label: 'Inset: the panels one raised page, a hairline between' },
  { variant: 'flush', label: 'Flush: one surface, a hairline between' },
]
</script>

<template>
  <SpecimenSheet class="panel-demo">
    <SpecimenRow v-for="{ variant, label } in VARIANTS" :key="variant" :label="label">
      <div class="panel-demo-frame">
        <DashboardGroup :variant="variant" :storage-key="`pegboard-playground:panels:${variant}`" :narrow-below="480">
          <DashboardPanel id="inbox" :label="`Inbox, ${variant}`" resizable :min-size="200" :max-size="360" :default-size="240">
            <template #header>
              <DashboardNavbar title="Inbox" :toggle="false">
                <template #right><BaseButton icon="i-lucide-plus" color="neutral" variant="ghost" aria-label="New message" /></template>
              </DashboardNavbar>
              <DashboardToolbar>
                <BaseTabs v-model="view" :items="VIEWS" :content="false" size="xs" label="Show" />
              </DashboardToolbar>
            </template>
            <button
              v-for="message in MESSAGES"
              :key="message"
              type="button"
              class="panel-demo-row"
              :aria-pressed="picked === message"
              @click="picked = message"
            >
              {{ message }}
            </button>
          </DashboardPanel>
          <DashboardPanel>
            <template #header>
              <DashboardNavbar :toggle="false">
                <template #title><BaseBreadcrumb :items="[{ label: 'Inbox', href: '#/dashboard-panel' }, { label: picked }]" /></template>
                <template #right>
                  <BaseButton icon="i-lucide-archive" color="neutral" variant="ghost" aria-label="Archive" />
                  <BaseButton label="Reply" color="neutral" />
                </template>
              </DashboardNavbar>
            </template>
            <p class="panel-demo-text">{{ picked }}: the page beside the list takes the room that’s left.</p>
            <template #footer><div class="panel-demo-footer">Saved a moment ago</div></template>
          </DashboardPanel>
        </DashboardGroup>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.panel-demo {
  justify-items: stretch;
  width: min(48rem, 100%);
}
.panel-demo-frame {
  width: 100%;
  height: 24rem;
  overflow: hidden;
  border-radius: var(--editor-radius-surface);
  box-shadow: var(--editor-shadow);
}
.panel-demo-row {
  display: block;
  width: 100%;
  margin-block: -0.5rem;
  padding: 0.5rem;
  border-radius: var(--editor-radius-control);
  font-size: 0.8125rem;
  text-align: start;
}
.panel-demo-row:hover,
.panel-demo-row[aria-pressed='true'] {
  background: var(--editor-field);
}
.panel-demo-text {
  font-size: 0.875rem;
  color: var(--editor-text-muted);
}
.panel-demo-footer {
  padding: 0.5rem 1rem;
  font-size: 0.75rem;
  color: var(--editor-text-muted);
}
</style>
