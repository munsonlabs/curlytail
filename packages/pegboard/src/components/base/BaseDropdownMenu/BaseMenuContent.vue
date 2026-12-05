<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import BaseMenuItemBody from './BaseMenuItemBody.vue'
import BaseMenuLink from './BaseMenuLink.vue'
import { menuGroups } from './scripts/menuGroups'
import { DROPDOWN_MENU_PARTS, type MenuParts } from './scripts/menuParts'
import type { BaseFloating, BaseMenuItem, BaseMenuItems, BaseMenuParts } from '../../../types/base'

const props = withDefaults(defineProps<{ items?: BaseMenuItems; sub?: boolean; content?: BaseFloating; ui?: BaseMenuParts; parts?: MenuParts }>(), {
  parts: () => DROPDOWN_MENU_PARTS,
})
const groups = computed(() => menuGroups(props.items))
const Content = computed(() => (props.sub ? props.parts.SubContent : props.parts.Content))
const select = (item: BaseMenuItem, event: Event) => item.onSelect?.(event)
// A group of radios is one choice, Reka UI's radio group, its value the checked one's place in it.
const radioGroup = (group: BaseMenuItem[]) =>
  group.some((item) => item.type === 'radio') && { modelValue: String(group.findIndex((item) => item.type === 'radio' && item.checked)) }

// A menu still leaving ignores the page around it: in a menubar, its closing again would close the menu opened next.
// Reka UI hands back the wrapper that places the menu, the menu inside it.
const placed = useTemplateRef<{ $el: Element }>('menu')
function stayWhileLeaving(event: Event) {
  if (placed.value?.$el.querySelector('[role="menu"]')?.getAttribute('data-state') === 'closed') event.preventDefault()
}
</script>

<template>
  <component :is="Content" ref="menu" v-bind="content" data-slot="content" :class="['base-menu', ui?.content]" @interact-outside="stayWhileLeaving">
    <div role="presentation" data-slot="viewport" :class="['base-menu-viewport', ui?.viewport]">
      <component
        :is="radioGroup(group) ? parts.RadioGroup : parts.Group"
        v-for="(group, at) in groups"
        :key="at"
        v-bind="radioGroup(group) || {}"
        data-slot="group"
        :class="['base-menu-group', ui?.group]"
      >
        <template v-for="(item, index) in group" :key="index">
          <component :is="parts.Label" v-if="item.type === 'label'" data-slot="label" :class="['base-menu-label', ui?.label, item.class]">
            <BaseMenuItemBody :item="item" :ui="ui" :trailing="false" />
          </component>
          <component
            :is="parts.Separator"
            v-else-if="item.type === 'separator'"
            data-slot="separator"
            :class="['base-menu-separator', ui?.separator]"
          />
          <component :is="parts.Sub" v-else-if="item.children?.length">
            <component
              :is="parts.SubTrigger"
              as="button"
              type="button"
              :disabled="item.disabled"
              :text-value="item.label"
              data-slot="item"
              :data-color="item.color"
              :class="['base-menu-item', ui?.item, item.class]"
            >
              <BaseMenuItemBody :item="item" :ui="ui">
                <template #trailing>
                  <BaseIcon
                    name="i-lucide-chevron-right"
                    data-slot="itemTrailingIcon"
                    :class="['base-menu-icon', 'editor-directional', ui?.itemTrailingIcon]"
                  />
                </template>
              </BaseMenuItemBody>
            </component>
            <BaseMenuContent
              :items="item.children"
              sub
              :ui="ui"
              :parts="parts"
              :content="{ align: 'start', alignOffset: -4, sideOffset: 3, collisionPadding: 8 }"
            />
          </component>
          <component
            :is="parts.CheckboxItem"
            v-else-if="item.type === 'checkbox'"
            :disabled="item.disabled"
            :text-value="item.label"
            :model-value="item.checked"
            data-slot="item"
            :data-color="item.color"
            :class="['base-menu-item', ui?.item, item.class]"
            @update:model-value="item.onUpdateChecked?.($event === true)"
            @select="select(item, $event)"
          >
            <BaseMenuItemBody :item="item" :ui="ui">
              <template #trailing>
                <component :is="parts.ItemIndicator" as-child>
                  <BaseIcon name="i-lucide-check" data-slot="itemTrailingIcon" :class="['base-menu-icon', ui?.itemTrailingIcon]" />
                </component>
              </template>
            </BaseMenuItemBody>
          </component>
          <component
            :is="parts.RadioItem"
            v-else-if="item.type === 'radio'"
            :value="String(index)"
            :disabled="item.disabled"
            :text-value="item.label"
            data-slot="item"
            :data-color="item.color"
            :class="['base-menu-item', ui?.item, item.class]"
            @select="select(item, $event)"
          >
            <BaseMenuItemBody :item="item" :ui="ui">
              <template #trailing>
                <component :is="parts.ItemIndicator" as-child>
                  <BaseIcon name="i-lucide-check" data-slot="itemTrailingIcon" :class="['base-menu-icon', ui?.itemTrailingIcon]" />
                </component>
              </template>
            </BaseMenuItemBody>
          </component>
          <component :is="parts.Item" v-else as-child :disabled="item.disabled" :text-value="item.label" @select="select(item, $event)">
            <BaseMenuLink
              :to="item.to"
              :target="item.target"
              :disabled="item.disabled"
              data-slot="item"
              :data-color="item.color"
              :class="['base-menu-item', ui?.item, item.class]"
            >
              <BaseMenuItemBody :item="item" :ui="ui" />
            </BaseMenuLink>
          </component>
        </template>
      </component>
    </div>
  </component>
</template>

<style src="./styles/BaseMenuContent.menu.css"></style>
