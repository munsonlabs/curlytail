<script setup lang="ts">
import { createLibraryLoader, Widget } from '@curlytail/core'
import { kit } from './kit'
import type { Recipe } from './recipe'

defineProps<{ recipe: Recipe }>()

const { kit: drawing, definitions } = createLibraryLoader(kit, 'https://api.example.com/published/recipes/index.json')
</script>

<template>
  <Widget :kit="drawing" :definitions="definitions" :data="recipe" />
</template>
