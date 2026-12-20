<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { BaseEmpty, Card, LoadError } from '@curlytail/pegboard'
import { useHost } from '@curlytail/editor/host'
import type { TrashedLibrary } from '@curlytail/sdk/api'
import DeletedLibraryRow from './DeletedLibraryRow.vue'

const { client } = useHost()
const deleted = ref<TrashedLibrary[]>()
const problem = ref('')

async function read() {
  try {
    deleted.value = await client.trash()
    problem.value = ''
  } catch (error) {
    problem.value = (error as Error).message
  }
}
onMounted(read)
</script>

<template>
  <Card
    title="Deleted libraries"
    description="A deleted library is kept for 30 days, with its drafts, listed here for its publishers. Restored, it’s as it was, and apps loading it find it again."
    icon="i-lucide-trash-2"
    variant="raised"
  >
    <LoadError v-if="problem" icon="i-lucide-server-off" title="The trash couldn’t be read" :description="problem" :retry="read" />
    <ul v-else-if="deleted?.length" class="deleted-libraries">
      <DeletedLibraryRow v-for="library in deleted" :key="library.id" :library="library" @restored="read" />
    </ul>
    <BaseEmpty v-else-if="deleted" variant="none" size="sm" icon="i-lucide-trash-2" title="Nothing deleted in the last 30 days" />
  </Card>
</template>

<style scoped>
.deleted-libraries {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
</style>
