<script setup lang="ts">
/** One part in a `SpecimenRow`, named under it (Disabled, Loading). */
defineProps<{ label: string }>()
</script>

<template>
  <div class="specimen-item">
    <div class="specimen-item-part"><slot /></div>
    <span class="specimen-item-name">{{ label }}</span>
  </div>
</template>

<style scoped src="./styles/SpecimenItem.css"></style>
