<script setup lang="ts">
import { BaseButton, DisabledReason, formatWhen, useAction } from '@curlytail/pegboard'
import { useHost } from '@curlytail/editor/host'
import type { TrashedLibrary } from '@curlytail/sdk/api'
import { useRestoreLibrary } from './restoreLibrary'

const props = defineProps<{ library: TrashedLibrary }>()
const emit = defineEmits<{ restored: [] }>()
const { access } = useHost()
const cantRestore = access.whyNot('publisher')
const restore = useRestoreLibrary()
const restoring = useAction(async () => {
  if (await restore(props.library.id, props.library.name)) emit('restored')
})
</script>

<template>
  <li class="deleted-library">
    <span class="deleted-library-words">
      <span class="deleted-library-name">{{ library.name }}</span>
      <span class="deleted-library-when"
        >Deleted {{ formatWhen(library.deletedAt, 'day') }}, kept until {{ formatWhen(library.keptUntil, 'day') }}</span
      >
    </span>
    <DisabledReason v-slot="{ off }" :reason="cantRestore">
      <BaseButton
        label="Restore"
        icon="i-lucide-undo-2"
        size="sm"
        color="neutral"
        variant="outline"
        :disabled="off"
        :loading="restoring.running"
        @click="restoring.run"
      />
    </DisabledReason>
  </li>
</template>

<style scoped>
.deleted-library {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.deleted-library-words {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 0.125rem;
}
.deleted-library-name {
  font-weight: 500;
}
.deleted-library-when {
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
</style>
