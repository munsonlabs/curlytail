<script setup>
import { onMounted, ref } from 'vue'
import { useHost } from '@curlytail/editor/host'

const props = defineProps({ library: { type: String, required: true } })
const notes = useHost().service('notes')
const line = ref('')

onMounted(async () => {
  line.value = ((await notes.of(props.library).catch(() => '')) ?? '').split('\n')[0]
})
</script>

<template>
  <p v-if="line" class="notes-line">Notes: {{ line }}</p>
</template>

<style scoped>
.notes-line {
  margin: 0.5rem 0 0;
  color: GrayText;
}
</style>
