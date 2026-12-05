<script setup lang="ts" generic="Version extends SavedVersion">
import { computed, ref, watch } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseEmpty from '../../base/BaseEmpty/BaseEmpty.vue'
import { useLabels } from '../../../composables/useLabels'
import { rowAfterKey } from '../../../utils/rowAfterKey'
import { versionLines } from './scripts/versionHistory'
import type { SavedVersion, VersionHistoryProps } from './scripts/VersionHistory.types'

const props = withDefaults(defineProps<VersionHistoryProps<Version>>(), {
  variant: 'card',
})
const emit = defineEmits<{
  restore: [version: Version]
}>()
const picked = defineModel<string | number>('picked')
const labels = useLabels()

const pickedVersion = computed(() => props.versions.find((version) => version.id === picked.value))
const empty = computed(() => !props.loading && !props.versions.length)
const isCurrent = (version: Version) => version.id === props.current

const pickedIndex = () => props.versions.findIndex((version) => version.id === picked.value)
const focused = ref(Math.max(pickedIndex(), 0))
watch(picked, () => (focused.value = Math.max(pickedIndex(), 0)))
const list = ref<HTMLElement>()

function moveFocus(event: KeyboardEvent, index: number) {
  const next = rowAfterKey(event.key, index, props.versions.length)
  if (next === undefined) return
  event.preventDefault()
  focused.value = next
  list.value?.querySelectorAll<HTMLElement>('.version-history-row')[next]?.focus()
}

function restore() {
  if (pickedVersion.value) emit('restore', pickedVersion.value)
}
</script>

<template>
  <section data-slot="root" :class="['version-history', ui?.root]" :data-variant="variant">
    <slot v-if="empty" name="empty">
      <BaseEmpty variant="none" icon="i-lucide-history" :title="emptyTitle ?? labels.versionHistoryEmpty" :description="emptyDescription" />
    </slot>
    <div v-else data-slot="body" :class="['version-history-body', ui?.body]">
      <ol ref="list" data-slot="list" :class="['version-history-list', ui?.list]" :aria-label="label ?? labels.versionHistory">
        <li v-for="(version, index) in versions" :key="version.id" data-slot="item" :class="['version-history-item', ui?.item]">
          <button
            type="button"
            data-slot="row"
            :class="['version-history-row', ui?.row]"
            :data-picked="version.id === picked || undefined"
            :data-labelled="version.label ? true : undefined"
            :tabindex="index === focused ? 0 : -1"
            :aria-pressed="version.id === picked"
            @click="picked = version.id"
            @keydown="moveFocus($event, index)"
            @focus="focused = index"
          >
            <span data-slot="title" :class="['version-history-title', ui?.title]">
              <span data-slot="name" :class="['version-history-name', ui?.name]">{{ versionLines(version).title }}</span>
              <slot name="badge" :version="version" />
              <span v-if="!version.label && versionLines(version).byline" data-slot="byline" :class="['version-history-byline', ui?.byline]">
                · {{ versionLines(version).byline }}</span
              >
              <span v-if="isCurrent(version)" data-slot="current" :class="['version-history-current', ui?.current]">{{
                currentLabel ?? labels.versionHistoryCurrent
              }}</span>
            </span>
            <span v-if="version.label && versionLines(version).byline" data-slot="byline" :class="['version-history-byline', ui?.byline]">{{
              versionLines(version).byline
            }}</span>
          </button>
        </li>
      </ol>
      <aside v-if="pickedVersion" data-slot="picked" :class="['version-history-picked', ui?.picked]" :aria-label="versionLines(pickedVersion).title">
        <div data-slot="pickedTitle" :class="['version-history-picked-title', ui?.pickedTitle]">
          <slot name="title" :version="pickedVersion">{{ versionLines(pickedVersion).title }}</slot>
        </div>
        <div data-slot="pickedBody" :class="['version-history-picked-body', ui?.pickedBody]">
          <slot name="picked" :version="pickedVersion" />
        </div>
        <div data-slot="pickedActions" :class="['version-history-picked-actions', ui?.pickedActions]">
          <slot name="actions" :version="pickedVersion" :restore="restore">
            <BaseButton
              :label="restoreLabel ?? labels.versionHistoryRestore"
              icon="i-lucide-history"
              size="sm"
              color="neutral"
              :loading="restoring"
              :disabled="restoreDisabled || isCurrent(pickedVersion)"
              @click="restore"
            />
          </slot>
        </div>
      </aside>
    </div>
  </section>
</template>

<style scoped src="./styles/VersionHistory.css"></style>
