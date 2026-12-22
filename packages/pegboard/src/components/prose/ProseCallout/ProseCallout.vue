<script setup lang="ts">
import { computed } from 'vue'
import BaseAlert from '../../base/BaseAlert/BaseAlert.vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { useLabels } from '../../../composables/useLabels'
import { useRouteLink } from '../../../composables/useRouteLink'
import { CALLOUT_KINDS } from './scripts/calloutKinds'
import { addDocsIcons } from '../../../utils/addDocsIcons'
import type { ProseCalloutProps } from './scripts/ProseCallout.types'

addDocsIcons()

const props = withDefaults(defineProps<ProseCalloutProps>(), { kind: 'note' })
const labels = useLabels()
const look = computed(() => CALLOUT_KINDS[props.kind])
const link = useRouteLink(() => props.to, undefined)
</script>

<template>
  <component
    :is="to ? 'a' : 'aside'"
    data-slot="root"
    :class="['prose-callout', ui?.root]"
    :data-kind="kind"
    :aria-label="to ? undefined : (title ?? labels[look.label])"
    v-bind="to ? { href: link.href.value, rel: link.rel.value } : {}"
    @click="to && link.navigate($event)"
  >
    <BaseAlert
      :title="title"
      :icon="icon ?? look.icon"
      :color="look.color"
      variant="subtle"
      :ui="{ root: 'prose-callout-alert', description: 'prose-callout-body' }"
    >
      <template #description><slot /></template>
    </BaseAlert>
    <BaseIcon v-if="to" name="i-lucide-arrow-up-right" data-slot="arrow" :class="['prose-callout-arrow', 'editor-directional', ui?.arrow]" />
  </component>
</template>

<style scoped src="./styles/ProseCallout.css"></style>
<style src="./styles/ProseCallout.body.css"></style>
