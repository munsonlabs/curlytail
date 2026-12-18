<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { iconLibraryFor } from '@curlytail/core/icon'
import { BaseButton, BaseCaption, BaseInput, BaseSelect, EditorSection, IconTile } from '@curlytail/pegboard'
import { Sigil } from '@munsonlabs/sigil/vue'
import { useStudio } from '../state/createStudio'
import IconEdit from './IconEdit.vue'
import { ADDRESS, APP, basesFor, ICON_NAME, iconsUsed, withBase } from './iconSet'

const studio = useStudio()
const library = computed(() => iconLibraryFor(studio.kit))
const used = computed(() => [...iconsUsed(studio.widgets, studio.kit)])
const own = computed(() => Object.keys(studio.icons.custom ?? {}).filter((name) => !used.value.some(([used]) => used === name)))
const bases = computed(() => basesFor(studio.props.kit))
const isAddress = (base: string) => /^https?:\/\//.test(base)

const typing = ref(false)
const address = ref('')
watch(
  () => editor.icons.base,
  (base) => {
    if (base && isAddress(base)) address.value = base
  },
  { immediate: true },
)
const choice = computed({
  get: () => (typing.value || isAddress(editor.icons.base ?? '') ? ADDRESS : editor.icons.base || APP),
  set(value: string) {
    typing.value = value === ADDRESS
    if (value !== ADDRESS) editor.setIcons(withBase(editor.icons, value === APP ? '' : value))
  },
})
const addressOk = computed(() => /^https?:\/\/\S+$/.test(address.value.trim()) && address.value.includes('{name}'))
function useAddress() {
  typing.value = false
  editor.setIcons(withBase(editor.icons, address.value.trim()))
}

const chosen = ref<string>()
const newName = ref('')
const nameOk = computed(() => ICON_NAME.test(newName.value.trim()))
function addOwn() {
  chosen.value = newName.value.trim()
  newName.value = ''
}
const markOf = (name: string) =>
  studio.icons.custom?.[name] ? { mark: 'primary', markLabel: 'Your own' } : studio.icons.map?.[name] ? { mark: 'info', markLabel: 'Mapped' } : {}
</script>

<template>
  <section class="icons-tab">
    <EditorSection label="Where they come from">
      <div class="icons-tab-base">
        <BaseSelect v-model="choice" :items="bases" size="xs" variant="soft" aria-label="Where the icons come from" />
        <form v-if="choice === ADDRESS" class="icons-tab-address" @submit.prevent="useAddress">
          <BaseInput v-model="address" size="xs" variant="soft" placeholder="https://example.com/icons/{name}.svg" aria-label="The icons’ address" />
          <BaseButton type="submit" label="Use" size="xs" color="neutral" variant="soft" :disabled="!addressOk" />
        </form>
        <BaseCaption text="For every widget, published with them. An icon of your own goes over the set’s." />
      </div>
    </EditorSection>
    <EditorSection label="What the widgets draw">
      <BaseCaption v-if="!used.length" text="None of the widgets draws an icon yet." />
      <div class="icons-tab-grid">
        <IconTile
          v-for="[name, by] in used"
          :key="name"
          :name="name"
          :selected="chosen === name"
          :title="`In ${by.join(', ')}`"
          v-bind="markOf(name)"
          @click="chosen = chosen === name ? undefined : name"
        >
          <template #glyph><Sigil :name="name" :library="library" /></template>
        </IconTile>
      </div>
    </EditorSection>
    <EditorSection label="Your own">
      <div class="icons-tab-grid">
        <IconTile
          v-for="name in own"
          :key="name"
          :name="name"
          :selected="chosen === name"
          mark="primary"
          mark-label="Your own"
          @click="chosen = name"
        >
          <template #glyph><Sigil :name="name" :library="library" /></template>
        </IconTile>
      </div>
      <form class="icons-tab-address" @submit.prevent="addOwn">
        <BaseInput v-model="newName" size="xs" variant="soft" placeholder="a-name" aria-label="A new icon’s name" />
        <BaseButton type="submit" label="Add" icon="i-lucide-plus" size="xs" color="neutral" variant="soft" :disabled="!nameOk" />
      </form>
    </EditorSection>
    <EditorSection v-if="chosen" :label="chosen">
      <IconEdit :name="chosen" />
    </EditorSection>
  </section>
</template>

<style scoped>
.icons-tab {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem;
}

.icons-tab-base {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.icons-tab-address {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.25rem;
}

.icons-tab-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(4.5rem, 1fr));
  gap: 0.25rem;
}
</style>
