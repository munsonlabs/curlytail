<script setup lang="ts">
import { VersionHistory, type SavedVersion } from '@munsonlabs/pegboard'

const minutesAgo = (minutes: number) => Date.now() - minutes * 60_000
const VERSIONS: (SavedVersion & { id: number })[] = [
  { id: 3, at: minutesAgo(12) },
  { id: 2, at: minutesAgo(95), label: 'Version 2', author: 'Ada', detail: 'Release 4' },
  { id: 1, at: minutesAgo(400), label: 'Version 1', author: 'Grace', detail: 'Release 1' },
]
</script>

<template>
  <div class="version-history-preview">
    <VersionHistory :versions="VERSIONS" :current="3" />
  </div>
</template>

<style scoped>
.version-history-preview {
  width: 26rem;
}
</style>
