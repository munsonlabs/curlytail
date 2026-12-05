<script setup lang="ts">
import { computed } from 'vue'
import { ListboxContent, ListboxFilter, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxItemIndicator, ListboxRoot } from 'reka-ui'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import BaseInput from '../BaseInput/BaseInput.vue'
import BaseKbd from '../BaseKbd/BaseKbd.vue'
import { useLabels } from '../../../composables/useLabels'
import { searchPalette } from './scripts/paletteSearch'
import type { BaseCommandPaletteProps, BasePaletteItem } from './scripts/BaseCommandPalette.types'

const props = withDefaults(defineProps<BaseCommandPaletteProps>(), {
  groups: () => [],
  icon: 'i-lucide-search',
  autofocus: true,
  limit: 12,
})
const searchTerm = defineModel<string>('searchTerm', { default: '' })
const slots = defineSlots<{
  'item-trailing'?: (props: { item: BasePaletteItem }) => unknown
  empty?: (props: { searchTerm: string }) => unknown
  footer?: () => unknown
}>()
const shown = computed(() => searchPalette(props.groups, searchTerm.value, props.limit))
const run = (item: BasePaletteItem, event: Event) => item.onSelect?.(event)
const labels = useLabels()
</script>

<template>
  <ListboxRoot data-slot="root" :class="['base-palette', ui?.root]" highlight-on-hover>
    <ListboxFilter v-model="searchTerm" as-child>
      <BaseInput
        v-model="searchTerm"
        variant="none"
        :icon="icon"
        :placeholder="placeholder ?? labels.paletteSearch"
        :autofocus="autofocus"
        :aria-label="labels.search"
        data-slot="input"
        :class="['base-palette-input', ui?.input]"
      />
    </ListboxFilter>
    <ListboxContent data-slot="content" :class="['base-palette-content', ui?.content]" :aria-label="label ?? labels.palette">
      <div v-if="shown.length" role="presentation" data-slot="viewport" :class="['base-palette-viewport', ui?.viewport]">
        <ListboxGroup v-for="group in shown" :key="group.id" data-slot="group" :class="['base-palette-group', ui?.group]">
          <ListboxGroupLabel v-if="group.label" data-slot="label" :class="['base-palette-label', ui?.label]">{{ group.label }}</ListboxGroupLabel>
          <ListboxItem
            v-for="(command, index) in group.items"
            :key="`${group.id}-${index}`"
            :value="command.item"
            :disabled="command.item.disabled"
            as-child
            @select="run(command.item, $event)"
          >
            <button type="button" data-slot="item" :data-active="command.item.active || undefined" :class="['base-palette-item', ui?.item]">
              <BaseIcon
                v-if="command.item.icon"
                :name="command.item.icon"
                data-slot="itemLeadingIcon"
                :class="['base-palette-item-icon', ui?.itemLeadingIcon]"
              />
              <span
                v-if="command.item.chip"
                data-slot="itemLeadingChip"
                :data-color="command.item.chip.color ?? 'primary'"
                :data-on-icon="command.item.icon ? '' : undefined"
                :class="['base-palette-chip', ui?.itemLeadingChip]"
              />
              <span data-slot="itemWrapper" :class="['base-palette-item-wrapper', ui?.itemWrapper]">
                <span data-slot="itemLabel" :class="['base-palette-item-label', ui?.itemLabel]">
                  <span data-slot="itemLabelBase" :class="['base-palette-item-label-base', ui?.itemLabelBase]"
                    ><template v-for="(part, at) in command.label" :key="at"
                      ><mark v-if="part.marked">{{ part.text }}</mark
                      ><template v-else>{{ part.text }}</template></template
                    ></span
                  >
                  <span v-if="command.suffix.length" data-slot="itemLabelSuffix" :class="['base-palette-item-suffix', ui?.itemLabelSuffix]"
                    ><template v-for="(part, at) in command.suffix" :key="at"
                      ><mark v-if="part.marked">{{ part.text }}</mark
                      ><template v-else>{{ part.text }}</template></template
                    ></span
                  >
                </span>
                <span v-if="command.description.length" data-slot="itemDescription" :class="['base-palette-item-description', ui?.itemDescription]"
                  ><template v-for="(part, at) in command.description" :key="at"
                    ><mark v-if="part.marked">{{ part.text }}</mark
                    ><template v-else>{{ part.text }}</template></template
                  ></span
                >
              </span>
              <span data-slot="itemTrailing" :class="['base-palette-item-trailing', ui?.itemTrailing]">
                <slot name="item-trailing" :item="command.item">
                  <span v-if="command.item.kbds?.length" data-slot="itemTrailingKbds" :class="['base-palette-item-kbds', ui?.itemTrailingKbds]">
                    <BaseKbd v-for="key in command.item.kbds" :key="key" :value="key" />
                  </span>
                </slot>
                <ListboxItemIndicator as-child>
                  <BaseIcon name="i-lucide-check" data-slot="itemTrailingIcon" :class="['base-palette-item-icon', ui?.itemTrailingIcon]" />
                </ListboxItemIndicator>
              </span>
            </button>
          </ListboxItem>
        </ListboxGroup>
      </div>
      <div v-else data-slot="empty" :class="['base-palette-empty', ui?.empty]">
        <slot name="empty" :search-term="searchTerm">{{ empty ?? labels.paletteEmpty }}</slot>
      </div>
    </ListboxContent>
    <div v-if="slots.footer" data-slot="footer" :class="['base-palette-footer', ui?.footer]"><slot name="footer" /></div>
  </ListboxRoot>
</template>

<style scoped src="./styles/BaseCommandPalette.css"></style>
