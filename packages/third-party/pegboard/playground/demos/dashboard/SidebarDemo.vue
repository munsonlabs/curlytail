<script setup lang="ts">
import { ref } from 'vue'
import {
  DashboardGroup,
  DashboardNavbar,
  DashboardPanel,
  DashboardSidebar,
  DashboardSwitcher,
  UserItem,
  type DashboardSwitcherItem,
  type DashboardNavItem,
  type DashboardVariant,
} from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const NAV: DashboardNavItem[] = [
  { label: 'Home', icon: 'i-lucide-house', active: true },
  { label: 'Inbox', icon: 'i-lucide-inbox', badge: 4 },
  { label: 'Customers', icon: 'i-lucide-users' },
  { type: 'label', label: 'Workspace' },
  { label: 'Reports', icon: 'i-lucide-chart-column' },
  { label: 'Settings', icon: 'i-lucide-settings' },
]
const collapsed = ref(false)
const workspace = ref('acme')
const WORKSPACES: DashboardSwitcherItem[] = [
  { value: 'acme', label: 'Acme', description: 'Pro plan, 12 seats' },
  { value: 'globex', label: 'Globex', description: 'Free plan, 3 seats' },
  { value: 'initech', label: 'Initech', description: 'Team plan, 40 seats' },
]
const NEW_WORKSPACE = [{ label: 'New workspace', icon: 'i-lucide-plus' }]
const VARIANTS: { variant: DashboardVariant; label: string }[] = [
  { variant: 'inset', label: 'Inset: flush on the stage, the page raised beside it' },
  { variant: 'flush', label: 'Flush: one surface, a hairline between' },
]
</script>

<template>
  <SpecimenSheet class="sidebar-demo">
    <SpecimenRow
      :label="`Floating, the default: resized from its edge, folded to its rail, a switcher in its head (collapsed: ${collapsed}, ${workspace})`"
    >
      <div class="sidebar-demo-frame">
        <DashboardGroup storage-key="pegboard-playground:sidebar" :narrow-below="480">
          <DashboardSidebar v-model:collapsed="collapsed" :items="NAV" resizable collapsible>
            <template #header><DashboardSwitcher v-model="workspace" :items="WORKSPACES" :actions="NEW_WORKSPACE" /></template>
            <template #footer><UserItem name="Ada Lovelace" description="ada@acme.test" /></template>
          </DashboardSidebar>
          <DashboardPanel
            ><template #header><DashboardNavbar title="Home" /></template
          ></DashboardPanel>
        </DashboardGroup>
      </div>
    </SpecimenRow>
    <SpecimenRow v-for="{ variant, label } in VARIANTS" :key="variant" :label="label">
      <div class="sidebar-demo-frame">
        <DashboardGroup :variant="variant" :persistent="false" :narrow-below="480">
          <DashboardSidebar :items="NAV" collapsible :label="`Pages, ${variant}`">
            <template #footer><UserItem name="Ada Lovelace" description="ada@acme.test" /></template>
          </DashboardSidebar>
          <DashboardPanel
            ><template #header><DashboardNavbar title="Home" /></template
          ></DashboardPanel>
        </DashboardGroup>
      </div>
    </SpecimenRow>
    <SpecimenRow label="At the end">
      <div class="sidebar-demo-frame">
        <DashboardGroup :persistent="false" :narrow-below="480">
          <DashboardPanel
            ><template #header><DashboardNavbar title="Home" toggle-side="end" /></template
          ></DashboardPanel>
          <DashboardSidebar :items="NAV" side="end" collapsible :default-size="200" label="Pages" />
        </DashboardGroup>
      </div>
    </SpecimenRow>
    <SpecimenRow label="On a phone: its rail, a pill floating down the side, never closed">
      <div class="sidebar-demo-frame sidebar-demo-phone">
        <DashboardGroup :persistent="false">
          <DashboardSidebar :items="NAV" label="Phone rail">
            <template #footer><UserItem name="Ada Lovelace" /></template>
          </DashboardSidebar>
          <DashboardPanel
            ><template #header><DashboardNavbar title="Home" /></template
          ></DashboardPanel>
        </DashboardGroup>
      </div>
    </SpecimenRow>
    <SpecimenRow label="On a phone: tabs, the rest in More">
      <div class="sidebar-demo-frame sidebar-demo-phone">
        <DashboardGroup :persistent="false">
          <DashboardSidebar :items="NAV" mobile="tabs" label="Phone tabs">
            <template #footer><UserItem name="Ada Lovelace" description="ada@acme.test" /></template>
          </DashboardSidebar>
          <DashboardPanel
            ><template #header><DashboardNavbar title="Home" /></template
          ></DashboardPanel>
        </DashboardGroup>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.sidebar-demo {
  justify-items: stretch;
  width: min(48rem, 100%);
}
.sidebar-demo-frame {
  width: 100%;
  height: 22rem;
  overflow: hidden;
  border-radius: var(--editor-radius-surface);
  box-shadow: var(--editor-shadow);
}
.sidebar-demo-phone {
  max-width: 24.375rem;
}
</style>
