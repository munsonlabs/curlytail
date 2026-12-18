<script setup lang="ts">
import {
  BaseBadge,
  BaseButton,
  BaseIcon,
  BaseKbd,
  BaseSeparator,
  BaseSkeleton,
  type BaseButtonVariant,
  type BaseColour,
  type BaseSize,
} from '@curlytail/pegboard'
import { SpecimenGrid, SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VARIANTS: BaseButtonVariant[] = ['solid', 'outline', 'soft', 'subtle', 'ghost', 'link']
const BADGE_VARIANTS: ('solid' | 'outline' | 'soft' | 'subtle' | 'quiet')[] = ['solid', 'outline', 'soft', 'subtle', 'quiet']
const KEY_VARIANTS: ('outline' | 'soft' | 'tint')[] = ['outline', 'soft', 'tint']
const COLOURS: BaseColour[] = ['neutral', 'primary', 'success', 'warning', 'error', 'info']
const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']

const named = (value: string) => value[0].toUpperCase() + value.slice(1)
</script>

<template>
  <SpecimenSheet>
    <SpecimenGrid label="Buttons: variants and colours" :rows="VARIANTS" :columns="COLOURS" :row-name="named" :column-name="named">
      <template #default="{ row, column }"><BaseButton :variant="row" :color="column" label="Save" /></template>
    </SpecimenGrid>

    <SpecimenRow label="Sizes" :items="SIZES">
      <template #item="{ item }"><BaseButton :size="item" icon="i-lucide-plus" label="Add" color="neutral" variant="outline" /></template>
    </SpecimenRow>

    <SpecimenRow label="Icons, keys and links">
      <SpecimenItem label="Leading icon"><BaseButton icon="i-lucide-sparkles" label="Make" /></SpecimenItem>
      <SpecimenItem label="Trailing icon">
        <BaseButton label="More" color="neutral" variant="soft" trailing-icon="i-lucide-chevron-down" />
      </SpecimenItem>
      <SpecimenItem label="Icon alone"><BaseButton icon="i-lucide-x" color="neutral" variant="ghost" aria-label="Close" /></SpecimenItem>
      <SpecimenItem label="With keys">
        <BaseButton label="Send" color="neutral">
          <template #trailing><BaseKbd value="meta" size="sm" /><BaseKbd value="enter" size="sm" /></template>
        </BaseButton>
      </SpecimenItem>
      <SpecimenItem label="A link">
        <BaseButton
          label="Open"
          to="https://github.com/munsonlabs"
          target="_blank"
          trailing-icon="i-lucide-arrow-up-right"
          color="neutral"
          variant="outline"
        />
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="States">
      <SpecimenItem label="Disabled"><BaseButton label="Save" disabled /></SpecimenItem>
      <SpecimenItem label="Loading"><BaseButton label="Saving" loading color="neutral" /></SpecimenItem>
    </SpecimenRow>

    <SpecimenGrid label="Badges: variants and colours" :rows="BADGE_VARIANTS" :columns="COLOURS" :row-name="named" :column-name="named">
      <template #default="{ row, column }"><BaseBadge :variant="row" :color="column" label="Live" /></template>
    </SpecimenGrid>

    <SpecimenRow label="Keys">
      <SpecimenItem v-for="variant in KEY_VARIANTS" :key="variant" :label="named(variant)">
        <span class="buttons-demo-keys"><BaseKbd :variant="variant" value="meta" /><BaseKbd :variant="variant" value="k" /></span>
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Marks">
      <SpecimenItem label="Icon"><BaseIcon name="i-lucide-sparkles" class="buttons-demo-icon" /></SpecimenItem>
      <SpecimenItem label="Separator"><BaseSeparator orientation="vertical" class="buttons-demo-separator" /></SpecimenItem>
      <SpecimenItem label="Skeleton"><BaseSkeleton class="buttons-demo-skeleton" /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.buttons-demo-keys {
  display: flex;
  gap: 0.25rem;
}
.buttons-demo-icon {
  width: 1.25rem;
  height: 1.25rem;
}
.buttons-demo-separator {
  height: 1.25rem;
}
.buttons-demo-skeleton {
  width: 6rem;
  height: 1rem;
}
</style>
