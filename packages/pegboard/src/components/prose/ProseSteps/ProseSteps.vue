<script setup lang="ts">
import type { ProseStepsProps } from './scripts/ProseSteps.types'

defineProps<ProseStepsProps>()
</script>

<template>
  <div data-slot="root" :class="['prose-steps', ui?.root]"><slot /></div>
</template>

<style src="./styles/ProseSteps.content.css"></style>
