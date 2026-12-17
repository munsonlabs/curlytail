<script setup lang="ts">
import type { AiOrbProps } from './scripts/AiOrb.types'

defineProps<AiOrbProps>()
</script>

<template>
  <span data-slot="root" :class="['ai-orb', ui?.root]" :data-thinking="thinking || undefined" aria-hidden="true" />
</template>

<style scoped src="./styles/AiOrb.css"></style>
