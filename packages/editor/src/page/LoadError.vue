<script setup lang="ts">
import { LoadError } from '@curlytail/pegboard'
import '../editorIcons'

withDefaults(defineProps<{ library: string; missing?: boolean; error?: string; retry?: () => unknown }>(), {
  missing: false,
  error: '',
  retry: undefined,
})
</script>

<template>
  <LoadError
    v-if="missing"
    icon="i-lucide-folder-x"
    :title="`No library “${library}”`"
    description="It may have been removed, or the link is to one that never was."
    :actions="[{ label: 'Every library', icon: 'i-lucide-arrow-left', to: { name: 'home' } }]"
  />
  <LoadError v-else icon="i-lucide-server-off" title="No answer from the server" :description="error" :retry="retry" />
</template>
