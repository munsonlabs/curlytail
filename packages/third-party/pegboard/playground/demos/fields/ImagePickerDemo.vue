<script setup lang="ts">
import { ref } from 'vue'
import { BaseInput, ImagePicker } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const images = ref([
  { name: 'logo.svg', url: '/pictures/logo.svg' },
  { name: 'badge.svg', url: '/pictures/badge.svg' },
  { name: 'mark.svg', url: '/pictures/mark.svg' },
])
const address = ref('/pictures/logo.svg')
const uploading = ref(false)

async function upload(files: File[]) {
  uploading.value = true
  await new Promise((done) => setTimeout(done, 800))
  images.value = [...images.value, ...files.map((file) => ({ name: file.name, url: URL.createObjectURL(file) }))]
  uploading.value = false
}
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Type an address, or pick one with the button">
      <div class="image-picker-demo-field">
        <BaseInput v-model="address" size="xs" placeholder="An image’s address" aria-label="Image" class="image-picker-demo-input" />
        <ImagePicker
          v-model="address"
          :images="images"
          accept=".png,.jpg,.jpeg,.gif,.webp,.avif,.svg"
          :uploading="uploading"
          @upload="upload"
          @remove="images = images.filter((each) => each !== $event)"
        />
      </div>
    </SpecimenRow>
    <SpecimenRow label="Picked">
      <img v-if="address" :src="address" alt="" class="image-picker-demo-preview" />
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.image-picker-demo-field {
  display: flex;
  width: 18rem;
  max-width: 100%;
  gap: 0.25rem;
}
.image-picker-demo-input {
  flex: 1;
}
.image-picker-demo-preview {
  width: 4rem;
  height: 4rem;
  object-fit: contain;
}
</style>
