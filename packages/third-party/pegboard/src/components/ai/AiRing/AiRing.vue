<script setup lang="ts">
defineSlots<{ default(): unknown }>()
</script>

<template>
  <div data-slot="root" class="ai-ring"><slot /></div>
</template>

<style scoped src="./styles/AiRing.css"></style>
