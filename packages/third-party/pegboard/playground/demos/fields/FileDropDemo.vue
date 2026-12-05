<script setup lang="ts">
import { ref } from 'vue'
import { FileDrop } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const files = ref<File[]>([])

const uploading = ref(false)
const uploaded = ref('')
async function upload([file]: File[]) {
  uploading.value = true
  await new Promise((done) => setTimeout(done, 1500))
  uploading.value = false
  uploaded.value = `Uploaded ${file.name}.`
}
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Drop files, or choose them">
      <SpecimenItem label="Images, several at once">
        <FileDrop accept="image/*,.svg" multiple label="Drop images here, or" class="file-drop-demo-drop" @files="files = $event" />
      </SpecimenItem>
      <SpecimenItem label="Its own content, busy as it uploads">
        <FileDrop accept=".json" description="A library’s JSON, up to 1 MB." :busy="uploading" class="file-drop-demo-drop" @files="upload">
          <strong>Import a library</strong>
        </FileDrop>
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="States">
      <SpecimenItem label="Busy"><FileDrop busy class="file-drop-demo-drop" /></SpecimenItem>
      <SpecimenItem label="Disabled"><FileDrop disabled class="file-drop-demo-drop" /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p v-for="file in files" :key="file.name">{{ file.name }} · {{ Math.round(file.size / 1024) }} KB</p>
  <p v-if="uploaded">{{ uploaded }}</p>
</template>

<style scoped>
.file-drop-demo-drop {
  width: 18rem;
}
</style>
