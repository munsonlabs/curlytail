<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BasePopover from '../../base/BasePopover/BasePopover.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useLabels } from '../../../composables/useLabels'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import EditorSheet from '../../overlays/EditorSheet/EditorSheet.vue'
import ImageTile from '../ImageTile/ImageTile.vue'
import type { PickedImage } from '../../../types/fields'
import type { ImagePickerProps } from './scripts/ImagePicker.types'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ImagePickerProps>(), {
  accept: 'image/*',
})
const model = defineModel<string>({ default: '' })
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{
  upload: [files: File[]]
  remove: [image: PickedImage]
}>()
const labels = useLabels()
const name = computed(() => props.label ?? labels.value.imagePicker)
const narrow = useNarrowScreen()
const input = useTemplateRef<HTMLInputElement>('input')

function pick(image: PickedImage) {
  open.value = false
  if (image.url !== model.value) model.value = image.url
}
function chosen(event: Event) {
  const field = event.target as HTMLInputElement
  const files = [...(field.files ?? [])]
  field.value = ''
  if (files.length) emit('upload', files)
}
</script>

<template>
  <template v-if="narrow">
    <BaseButton
      v-bind="$attrs"
      icon="i-lucide-images"
      size="xs"
      color="neutral"
      variant="soft"
      :class="ui?.base"
      :aria-label="name"
      aria-haspopup="dialog"
      @click="open = true"
    />
    <EditorSheet v-model:open="open" :title="name">
      <template #body>
        <div data-slot="content" :class="['image-picker-content', ui?.content]" data-sheet>
          <div data-slot="head" :class="['image-picker-head', ui?.head]">
            <span data-slot="title" :class="['image-picker-title', ui?.title]">{{ title ?? labels.imagePickerTitle }}</span>
            <BaseButton
              :label="labels.imagePickerUpload"
              icon="i-lucide-upload"
              size="xs"
              color="neutral"
              variant="soft"
              :loading="uploading"
              @click="input?.click()"
            />
          </div>
          <div v-if="images.length" data-slot="grid" :class="['image-picker-grid', ui?.grid]">
            <ImageTile
              v-for="image in images"
              :key="image.file ?? image.url"
              :image="image"
              :selected="image.url === model"
              :busy="busy"
              data-slot="item"
              :class="ui?.item"
              @pick="pick(image)"
              @remove="emit('remove', image)"
            />
          </div>
          <p v-else data-slot="empty" :class="['image-picker-empty', ui?.empty]">{{ empty ?? labels.imagePickerEmpty }}</p>
        </div>
      </template>
    </EditorSheet>
  </template>
  <BasePopover v-else v-model:open="open" :content="{ align: 'start', side: 'bottom', sideOffset: 4 }">
    <BaseTooltip :text="name">
      <BaseButton v-bind="$attrs" icon="i-lucide-images" size="xs" color="neutral" variant="soft" :class="ui?.base" :aria-label="name" />
    </BaseTooltip>
    <template #content>
      <div data-slot="content" :class="['image-picker-content', ui?.content]">
        <div data-slot="head" :class="['image-picker-head', ui?.head]">
          <span data-slot="title" :class="['image-picker-title', ui?.title]">{{ title ?? labels.imagePickerTitle }}</span>
          <BaseButton
            :label="labels.imagePickerUpload"
            icon="i-lucide-upload"
            size="xs"
            color="neutral"
            variant="soft"
            :loading="uploading"
            @click="input?.click()"
          />
        </div>
        <div v-if="images.length" data-slot="grid" :class="['image-picker-grid', ui?.grid]">
          <ImageTile
            v-for="image in images"
            :key="image.file ?? image.url"
            :image="image"
            :selected="image.url === model"
            :busy="busy"
            data-slot="item"
            :class="ui?.item"
            @pick="pick(image)"
            @remove="emit('remove', image)"
          />
        </div>
        <p v-else data-slot="empty" :class="['image-picker-empty', ui?.empty]">{{ empty ?? labels.imagePickerEmpty }}</p>
      </div>
    </template>
  </BasePopover>
  <input ref="input" type="file" multiple :accept="accept || undefined" class="image-picker-files" @change="chosen" />
</template>

<style scoped src="./styles/ImagePicker.css"></style>
