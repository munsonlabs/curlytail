<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Face } from '@curlytail/sdk/api'
import { BaseButton, BaseFormField, BaseInput, CopyButton, FileDrop, useAction, useNotify } from '@curlytail/pegboard'
import { useHost } from '@curlytail/editor/host'
import FontFaceRow from './FontFaceRow.vue'
import { FONT_USES, stackWith, usesFamily } from './fontStacks'

const props = defineProps<{ library: string; vars: Record<string, string | undefined> }>()
const emit = defineEmits<{ use: [vars: Record<string, string>] }>()
const notify = useNotify()
const fonts = useHost().fonts

const kept = computed(() => fonts.fontsOf(props.library) ?? {})
const faces = computed(() => kept.value.faces ?? [])
const families = computed(() => fonts.familiesOf(props.library))
const stylesheet = computed(() => fonts.madeStylesheet(props.library))
void fonts.readFonts(props.library)

const isWebAddress = (text: string) => URL.canParse(text) && ['http:', 'https:'].includes(new URL(text).protocol)
const typed = ref('')
watch(
  () => kept.value.url,
  (url) => (typed.value = url ?? ''),
  { immediate: true },
)
const problem = computed(() => (typed.value.trim() && !isWebAddress(typed.value.trim()) ? 'A web address, starting with https:' : undefined))
function saveAddress() {
  if (problem.value || typed.value.trim() === (kept.value.url ?? '')) return
  fonts.saveFonts(props.library, { url: typed.value.trim() }).catch(notify.failing('The fonts weren’t saved'))
}

const uploading = useAction(async (files: File[]) => {
  await fonts.addFonts(props.library, files).catch(notify.failing('A font wasn’t uploaded'))
})
const removing = useAction(async (file: string) => {
  await fonts.removeFont(props.library, file).catch(notify.failing('The font wasn’t removed'))
})
const saveFace = (face: Face) => fonts.saveFonts(props.library, { faces: [face] }).catch(notify.failing('The font wasn’t saved'))
</script>

<template>
  <div class="library-fonts">
    <BaseFormField
      label="Fonts"
      description="The stylesheet your app loads its fonts from. The studio loads it too, so widgets draw with them; it isn’t published."
      :error="problem"
    >
      <BaseInput
        v-model="typed"
        type="url"
        placeholder="example.com/fonts.css"
        icon="i-lucide-type"
        class="library-fonts-address"
        @change="saveAddress"
        @keydown.enter="saveAddress"
      />
    </BaseFormField>
    <ul v-if="faces.length" class="library-fonts-faces">
      <FontFaceRow
        v-for="face in faces"
        :key="face.file"
        :face="face"
        :busy="removing.running"
        @change="saveFace"
        @remove="removing.run(face.file)"
      />
    </ul>
    <FileDrop
      label="Or drop font files here"
      button="Upload fonts"
      accept=".woff2,.woff,.ttf,.otf"
      multiple
      description="The studio keeps them and makes their stylesheet, for it and your app to load."
      :busy="uploading.running"
      @files="uploading.run"
    />
    <ul v-if="families.length" class="library-fonts-families">
      <li v-for="family in families" :key="family" class="library-fonts-family">
        <span class="library-fonts-family-name" :style="{ fontFamily: `'${family}'` }">{{ family }}</span>
        <BaseButton
          v-for="use in FONT_USES"
          :key="use.token"
          :label="use.label"
          size="xs"
          color="neutral"
          :variant="usesFamily(vars[use.token], family) ? 'solid' : 'outline'"
          :aria-pressed="usesFamily(vars[use.token], family)"
          @click="emit('use', { [use.token]: stackWith(family, use.token, vars[use.token]) })"
        />
      </li>
    </ul>
    <CopyButton v-if="stylesheet" :text="stylesheet" label="Copy the stylesheet’s address" copied-label="Copied" />
  </div>
</template>

<style scoped>
.library-fonts {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
.library-fonts-address {
  width: 100%;
}
.library-fonts-faces,
.library-fonts-families {
  display: grid;
  gap: 0.375rem;
}
.library-fonts-family {
  display: flex;
  gap: 0.375rem;
  align-items: center;
}
.library-fonts-family-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
