<script>
/** What a Stack is to the renderer: a container that lays its children out in a row or a column. */
export const spec = {
  type: 'Stack',
  container: true,
  props: {
    direction: { type: 'enum', options: ['column', 'row'], default: 'column' },
    gap: { type: 'string', default: 'var(--w-gap)' },
  },
}
</script>

<script setup>
defineProps({ direction: { type: String, required: true }, gap: { type: String, required: true } })
</script>

<template>
  <div class="w-stack" :style="{ flexDirection: direction, gap }"><slot /></div>
</template>

<style>
.w-stack {
  display: flex;
}
</style>
