<script setup lang="ts">
import { computed } from 'vue'
import { ImagePicker, useAction } from '@curlytail/pegboard'
import type { PickedImage } from '@curlytail/pegboard'
import { useStudio } from '../state/createStudio'

export interface ImagesService {
  images(): PickedImage[]
  read(): Promise<unknown>
  add(files: File[]): Promise<unknown>
  remove(file: string): Promise<unknown>
}

const props = defineProps<{ modelValue?: string }>()
const emit = defineEmits<{ change: [url: string] }>()
const studio = useStudio()
const library = computed(() => studio.service<ImagesService>('images'))
const failed = (title: string) => (error: unknown) => studio.notify.failed(error, title)
const opened = (open: boolean) => open && library.value?.read().catch(failed('The images weren’t read'))
const pick = (url: string) => url !== props.modelValue && emit('change', url)
const uploading = useAction((files: File[]) => library.value?.add(files).catch(failed('An image wasn’t uploaded')))
const removing = useAction((image: PickedImage) => image.file && library.value?.remove(image.file).catch(failed('The image wasn’t removed')))
</script>

<template>
  <ImagePicker
    v-if="library"
    :model-value="modelValue"
    :images="library.images()"
    label="Pick one of the library’s images"
    title="The library’s images"
    accept=".png,.jpg,.jpeg,.gif,.webp,.avif,.svg"
    empty="None yet. Upload one, and it has an address of its own to draw it from."
    :uploading="uploading.running"
    :busy="removing.running"
    @update:open="opened"
    @update:model-value="pick"
    @upload="uploading.run"
    @remove="removing.run"
  />
</template>
