<script setup lang="ts">
import { BaseEmpty } from '@curlytail/pegboard'
</script>

<template>
  <BaseEmpty
    icon="i-lucide-file-question"
    title="No page here"
    description="It may have moved: the tabs above have every page."
    :actions="[{ label: 'Go home', to: '/' }]"
    class="not-found"
  />
</template>

<style scoped>
.not-found {
  padding-block: 6rem;
}
</style>
