<script setup lang="ts">
defineOptions({ name: 'BaseSkeleton' })
</script>

<template>
  <div data-slot="base" class="base-skeleton" aria-hidden="true"><slot /></div>
</template>

<style scoped src="./styles/BaseSkeleton.css"></style>
