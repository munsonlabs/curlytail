<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, CanvasHint } from '@curlytail/pegboard'
import { useStudioState } from '../state/createStudio'

const studio = useStudioState()
const width = computed(() => studio.frames.find((frame) => frame.focused)?.width ?? studio.width)
const hasVariants = computed(() => !!studio.selected?.variants?.length)
const alsoDrawn = computed(() => studio.drawnIds.filter((id) => id !== studio.pinned))
</script>

<template>
  <template v-if="!studio.simple">
    <CanvasHint
      v-if="studio.following && hasVariants"
      class="variant-hint"
      data-hint="following"
      :tone="studio.pinned ? 'warning' : 'neutral'"
      icon="i-lucide-footprints"
      label="Following:"
    >
      <span v-if="studio.pinned"
        >at {{ width }}px edits go to <strong>{{ studio.pinned }}</strong
        ><template v-if="alsoDrawn.length"> ({{ alsoDrawn.join(', ') }} draws too)</template>.</span
      >
      <span v-else>at {{ width }}px no variant applies: edits go to the base.</span>
      <template #actions>
        <BaseButton label="Stop" size="sm" :color="studio.pinned ? 'warning' : 'neutral'" variant="soft" @click="studio.variant = 'auto'" />
      </template>
    </CanvasHint>
    <CanvasHint
      v-else-if="studio.pinned"
      class="variant-hint"
      data-hint="pinned"
      tone="warning"
      icon="i-lucide-git-branch"
      label="Editing a variant:"
    >
      <span><strong>{{ studio.pinned }}</strong>. Changes go to its overrides.</span>
      <template #actions>
        <BaseButton label="Back to base" size="sm" color="warning" variant="soft" @click="studio.variant = 'base'" />
      </template>
    </CanvasHint>
    <CanvasHint
      v-else-if="studio.variant === 'auto' && hasVariants"
      class="variant-hint"
      data-hint="automatic"
      icon="i-lucide-git-branch"
      :label="`At ${width}px:`"
    >
      <span v-if="studio.drawnIds.length"><strong>{{ studio.drawnIds.join(' + ') }}</strong> draws. Edits go to the base.</span>
      <span v-else>no variant applies, the base draws.</span>
      <template #actions>
        <BaseButton
          v-for="id in studio.drawnIds"
          :key="id"
          :label="`Edit ${id}`"
          size="sm"
          color="neutral"
          variant="soft"
          @click="studio.variant = id"
        />
        <BaseButton label="Follow" icon="i-lucide-footprints" size="sm" color="neutral" variant="soft" @click="studio.variant = 'follow'" />
      </template>
    </CanvasHint>
  </template>
</template>
