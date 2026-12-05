<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseDrawer, BaseModal, BaseSlideover, type BaseScreenEdge } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const modalOpen = ref(false)
const drawerOpen = ref(false)
const panelOpen = ref(false)
const SIDES: BaseScreenEdge[] = ['top', 'end', 'bottom', 'start']
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Each opened from its button">
      <SpecimenItem label="Modal">
        <BaseModal v-model:open="modalOpen" title="Publish the page" description="Readers see it at once.">
          <BaseButton label="A modal" color="neutral" variant="outline" />
          <template #body><p>Everything saved goes live.</p></template>
          <template #footer>
            <BaseButton label="Cancel" color="neutral" variant="ghost" @click="modalOpen = false" />
            <BaseButton label="Publish" color="neutral" @click="modalOpen = false" />
          </template>
        </BaseModal>
      </SpecimenItem>
      <SpecimenItem label="Drawer">
        <BaseDrawer v-model:open="drawerOpen" title="Share" description="Anyone with the link can see it." close>
          <BaseButton label="A drawer" color="neutral" variant="outline" />
          <template #body><p>The link, to copy.</p></template>
        </BaseDrawer>
      </SpecimenItem>
      <SpecimenItem label="Side panel">
        <BaseSlideover v-model:open="panelOpen" title="History" description="Every version, newest first.">
          <BaseButton label="A side panel" color="neutral" variant="outline" />
          <template #body><p>Version 3, published today.</p></template>
        </BaseSlideover>
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Side panels, from each side">
      <BaseSlideover v-for="side in SIDES" :key="side" :side="side" title="Layers" :description="`A panel at the ${side}.`">
        <BaseButton :label="`At the ${side}`" color="neutral" variant="soft" size="sm" />
        <template #body><p>Header, story, footer.</p></template>
      </BaseSlideover>
    </SpecimenRow>
  </SpecimenSheet>
</template>
