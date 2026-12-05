<script setup lang="ts">
import { ref } from 'vue'
import { ImageTile } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const images = ref([
  { name: 'logo.svg', url: '/pictures/logo.svg' },
  { name: 'badge.svg', url: '/pictures/badge.svg' },
  { name: 'mark.svg', url: '/pictures/mark.svg' },
])
const selected = ref('logo.svg')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Pick one, or take it away">
      <div class="image-tile-demo-grid">
        <ImageTile
          v-for="image in images"
          :key="image.name"
          :image="image"
          :selected="selected === image.name"
          @pick="selected = image.name"
          @remove="images = images.filter((each) => each !== image)"
        />
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.image-tile-demo-grid {
  display: grid;
  grid-template-columns: repeat(3, 6rem);
  gap: 0.5rem;
}
</style>
