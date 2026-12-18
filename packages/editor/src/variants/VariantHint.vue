<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, CanvasHint } from '@curlytail/pegboard'
import { useEditorState } from '../state/createEditor'

const editor = useEditorState()
const width = computed(() => editor.frames.find((frame) => frame.focused)?.width ?? editor.width)
const hasVariants = computed(() => !!editor.selected?.variants?.length)
const alsoDrawn = computed(() => editor.drawnIds.filter((id) => id !== editor.pinned))
</script>

<template>
  <template v-if="!editor.simple">
    <CanvasHint
      v-if="editor.following && hasVariants"
      class="variant-hint"
      data-hint="following"
      :tone="editor.pinned ? 'warning' : 'neutral'"
      icon="i-lucide-footprints"
      label="Following:"
    >
      <span v-if="editor.pinned"
        >at {{ width }}px edits go to <strong>{{ editor.pinned }}</strong
        ><template v-if="alsoDrawn.length"> ({{ alsoDrawn.join(', ') }} draws too)</template>.</span
      >
      <span v-else>at {{ width }}px no variant applies: edits go to the base.</span>
      <template #actions>
        <BaseButton label="Stop" size="sm" :color="editor.pinned ? 'warning' : 'neutral'" variant="soft" @click="editor.variant = 'auto'" />
      </template>
    </CanvasHint>
    <CanvasHint
      v-else-if="editor.pinned"
      class="variant-hint"
      data-hint="pinned"
      tone="warning"
      icon="i-lucide-git-branch"
      label="Editing a variant:"
    >
      <span><strong>{{ editor.pinned }}</strong>. Changes go to its overrides.</span>
      <template #actions>
        <BaseButton label="Back to base" size="sm" color="warning" variant="soft" @click="editor.variant = 'base'" />
      </template>
    </CanvasHint>
    <CanvasHint
      v-else-if="editor.variant === 'auto' && hasVariants"
      class="variant-hint"
      data-hint="automatic"
      icon="i-lucide-git-branch"
      :label="`At ${width}px:`"
    >
      <span v-if="editor.drawnIds.length"><strong>{{ editor.drawnIds.join(' + ') }}</strong> draws. Edits go to the base.</span>
      <span v-else>no variant applies, the base draws.</span>
      <template #actions>
        <BaseButton
          v-for="id in editor.drawnIds"
          :key="id"
          :label="`Edit ${id}`"
          size="sm"
          color="neutral"
          variant="soft"
          @click="editor.variant = id"
        />
        <BaseButton label="Follow" icon="i-lucide-footprints" size="sm" color="neutral" variant="soft" @click="editor.variant = 'follow'" />
      </template>
    </CanvasHint>
  </template>
</template>
