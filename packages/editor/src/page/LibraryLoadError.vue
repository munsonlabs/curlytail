<script setup lang="ts">
import { LoadError } from '@curlytail/pegboard'
import type { GoTo } from '../types/host'
import '../editorIcons'

// `everyLibrary`, the page listing every library, for a library that isn't there.
withDefaults(defineProps<{ library: string; everyLibrary: GoTo; missing?: boolean; error?: string; retry?: () => unknown }>(), {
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
    :actions="[{ label: 'Every library', icon: 'i-lucide-arrow-left', to: everyLibrary }]"
  />
  <LoadError v-else icon="i-lucide-server-off" title="No answer from the server" :description="error" :retry="retry" />
</template>
