<script setup lang="ts">
import BaseAvatar from '../BaseAvatar/BaseAvatar.vue'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import BaseKbd from '../BaseKbd/BaseKbd.vue'
import type { BaseMenuItem, BaseMenuParts, BaseSize } from '../../../types/base'

withDefaults(defineProps<{ item: BaseMenuItem; ui?: BaseMenuParts; trailing?: boolean; avatarSize?: BaseSize }>(), {
  trailing: true,
  avatarSize: 'xs',
})
defineSlots<{ trailing?: () => unknown }>()
</script>

<template>
  <BaseAvatar
    v-if="item.avatar"
    :size="avatarSize"
    v-bind="item.avatar"
    data-slot="itemLeadingAvatar"
    :class="['base-menu-leading-avatar', ui?.itemLeadingAvatar]"
  />
  <BaseIcon
    v-else-if="item.icon"
    :name="item.icon"
    data-slot="itemLeadingIcon"
    :class="['base-menu-icon', 'base-menu-leading-icon', ui?.itemLeadingIcon]"
  />
  <span data-slot="itemWrapper" :class="['base-menu-item-wrapper', ui?.itemWrapper]">
    <span data-slot="itemLabel" :class="['base-menu-item-label', ui?.itemLabel]">{{ item.label }}</span>
    <span v-if="item.description" data-slot="itemDescription" :class="['base-menu-item-description', ui?.itemDescription]">{{
      item.description
    }}</span>
  </span>
  <span v-if="trailing" data-slot="itemTrailing" :class="['base-menu-item-trailing', ui?.itemTrailing]">
    <span v-if="item.kbds?.length" data-slot="itemTrailingKbds" :class="['base-menu-kbds', ui?.itemTrailingKbds]">
      <BaseKbd v-for="key in item.kbds" :key="key" :value="key" variant="soft" />
    </span>
    <slot name="trailing" />
  </span>
</template>

<style src="./styles/BaseMenuItemBody.menu.css"></style>
