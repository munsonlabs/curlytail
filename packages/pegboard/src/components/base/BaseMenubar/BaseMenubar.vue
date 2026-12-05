<script setup lang="ts">
import { computed } from 'vue'
import { MenubarMenu, MenubarPortal, MenubarRoot, MenubarTrigger } from 'reka-ui'
import BaseMenuContent from '../BaseDropdownMenu/BaseMenuContent.vue'
import { MENUBAR_PARTS } from './scripts/menubarParts'
import { usePortalTarget } from '../../../composables/usePortalTarget'
import type { BaseMenubarProps } from './scripts/BaseMenubar.types'

const props = withDefaults(defineProps<BaseMenubarProps>(), { loop: true, portal: true })
const open = defineModel<string>({ default: '' })

const portalTarget = usePortalTarget()
const content = computed(() => ({ side: 'bottom' as const, align: 'start' as const, sideOffset: 4, collisionPadding: 8, ...props.content }))
</script>

<template>
  <MenubarRoot v-model="open" :loop="loop" class="base-menubar">
    <MenubarMenu v-for="menu in menus" :key="menu.label" :value="menu.label">
      <MenubarTrigger :disabled="menu.disabled" data-slot="trigger" :class="['base-menubar-trigger', ui?.trigger]">{{ menu.label }}</MenubarTrigger>
      <MenubarPortal :to="portalTarget" :disabled="!portal">
        <BaseMenuContent :items="menu.items" :parts="MENUBAR_PARTS" :content="content" :ui="ui" />
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>

<style scoped src="./styles/BaseMenubar.css"></style>
