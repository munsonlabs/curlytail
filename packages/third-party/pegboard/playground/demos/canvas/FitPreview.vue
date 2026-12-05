<script setup lang="ts">
import { BaseButton, EditorPill } from '@munsonlabs/pegboard'
</script>

<template>
  <div class="fit-preview">
    <div class="fit-preview-room fit-preview-room--wide">
      <EditorPill>
        <BaseButton icon="i-lucide-undo-2" color="neutral" variant="ghost" aria-label="Undo" />
        <BaseButton icon="i-lucide-redo-2" color="neutral" variant="ghost" aria-label="Redo" />
        <BaseButton icon="i-lucide-send" label="Publish" color="primary" />
      </EditorPill>
      <EditorPill>
        <BaseButton icon="i-lucide-sun" color="neutral" variant="ghost" aria-label="Light" />
        <BaseButton icon="i-lucide-moon" color="neutral" variant="ghost" aria-label="Dark" />
        <BaseButton icon="i-lucide-smartphone" color="neutral" variant="ghost" aria-label="Phone" />
        <BaseButton icon="i-lucide-tablet" color="neutral" variant="ghost" aria-label="Tablet" />
      </EditorPill>
    </div>
    <div class="fit-preview-room fit-preview-room--narrow">
      <EditorPill>
        <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
        <BaseButton icon="i-lucide-send" aria-label="Publish" color="primary" />
      </EditorPill>
      <EditorPill>
        <BaseButton icon="i-lucide-sun" color="neutral" variant="ghost" aria-label="Scheme" />
        <BaseButton icon="i-lucide-smartphone" trailing-icon="i-lucide-chevron-down" color="neutral" variant="ghost" aria-label="Width" />
      </EditorPill>
    </div>
  </div>
</template>

<style scoped>
.fit-preview {
  display: grid;
  justify-items: start;
  gap: 1rem;
}
.fit-preview-room {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem;
  border: 1px dashed var(--editor-border-strong);
  border-radius: var(--editor-radius-card);
}
.fit-preview-room--wide {
  width: 28rem;
}
.fit-preview-room--narrow {
  width: 16rem;
}
</style>
