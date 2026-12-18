<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { iconLibraryFor } from '@curlytail/core/icon'
import {
  BaseButton,
  BaseCaption,
  BaseInput,
  BaseTooltip,
  EditorSection,
  EditorSegmented,
  IconTile,
  plural,
  searchIcons,
  useCopy,
} from '@curlytail/pegboard'
import { Sigil } from '@munsonlabs/sigil/vue'
import { useEditor } from '../state/createEditor'
import IconEdit from './IconEdit.vue'
import { ADDRESS, APP, basesFor, ICON_NAME, iconsUsed, missingIcons, sureMatches, withBase, withCustom, withMatches } from './iconSet'
import { useIconNames } from './useIconNames'

const editor = useEditor()
const library = computed(() => iconLibraryFor(editor.kit))
const used = computed(() => [...iconsUsed(editor.widgets, editor.kit)])
const own = computed(() => Object.keys(editor.icons.custom ?? {}))
const bases = computed(() => basesFor(editor.props.kit))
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
const known = useIconNames(
  () => editor.icons.base,
  () => editor.props.kit,
)
const setLabel = computed(() => bases.value.find((base) => base.value === editor.icons.base)?.label ?? editor.icons.base)
const missing = computed(() =>
  missingIcons(
    used.value.map(([name]) => name),
    editor.icons,
    known.value,
  ),
)
const matches = computed(() => sureMatches(missing.value, known.value))
const matchesSaid = computed(() => matches.value.map(([ours, theirs]) => `${ours} → ${theirs}`).join(', '))

function matchAll() {
  const before = editor.icons
  const count = matches.value.length
  editor.setIcons(withMatches(before, matches.value))
  editor.notify.undoable(`Drew ${plural(count, 'icon')} as ${setLabel.value} names them`, () => editor.setIcons(before))
}

// What the choice of where they come from means, as it changes.
const hint = computed(() => {
  if (choice.value === ADDRESS) return 'Where each icon’s SVG is, with {name} for its name. Each one is cleaned before it’s drawn.'
  if (choice.value === APP) return 'Every widget’s icons come from the app’s own. Your own go over them; choose a set to browse one.'
  return `Every widget’s icons come from ${setLabel.value}, published with them. Your own go over it.`
})
const removeOwn = (name: string) => {
  if (chosen.value === name) chosen.value = undefined
  editor.setIcons(withCustom(editor.icons, name))
}

// The set to browse, a set's that lists its names: the first 120 until a search narrows them.
const query = ref('')
const browsable = computed(() => choice.value !== APP && choice.value !== ADDRESS && known.value.size > 0)
const found = computed(() =>
  searchIcons(
    [...known.value].map((name) => ({ name, tags: [] })),
    query.value,
  ),
)
const copyText = useCopy()
const copy = (name: string) => copyText(name, `Copied ${name}`)

function markOf(name: string) {
  if (editor.icons.custom?.[name]) return { mark: 'primary', markLabel: 'Your own' }
  if (editor.icons.map?.[name]) return { mark: 'info', markLabel: 'Mapped' }
  return missing.value.includes(name) ? { mark: 'warning', markLabel: `Not in ${setLabel.value}` } : {}
}
</script>

<template>
  <section class="icons-tab">
    <EditorSection label="Where they come from">
      <div class="icons-tab-base">
        <EditorSegmented v-model="choice" :items="bases" label="Where the icons come from" size="sm" />
        <form v-if="choice === ADDRESS" class="icons-tab-address" @submit.prevent="useAddress">
          <BaseInput v-model="address" size="xs" variant="soft" placeholder="https://example.com/icons/{name}.svg" aria-label="The icons’ address" />
          <BaseButton type="submit" label="Use" size="xs" color="neutral" variant="soft" :disabled="!addressOk" />
        </form>
        <BaseCaption class="icons-tab-hint" :text="hint" />
      </div>
    </EditorSection>
    <EditorSection label="What the widgets draw">
      <template v-if="matches.length" #actions>
        <BaseTooltip :text="matchesSaid">
          <BaseButton :label="`Match ${matches.length}`" icon="i-lucide-wand-sparkles" size="xs" color="warning" variant="soft" @click="matchAll" />
        </BaseTooltip>
      </template>
      <BaseCaption v-if="!used.length" text="None of the widgets draws an icon yet." />
      <BaseCaption
        v-else-if="missing.length"
        :text="`${missing.length} not in ${setLabel}, so drawn as nothing: pick one to draw it as one it has.`"
      />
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
      <BaseCaption v-if="!own.length" text="Add an SVG of your own: a logo, or one to replace the set’s by giving it the same name." />
      <div v-for="name in own" :key="name" class="icons-tab-own" :data-own="name">
        <span class="icons-tab-own-glyph"><Sigil :name="name" :library="library" /></span>
        <code class="icons-tab-own-name">{{ name }}</code>
        <span v-if="setLabel && known.has(name)" class="icons-tab-own-replaces">replaces {{ setLabel }}’s</span>
        <BaseButton icon="i-lucide-pencil" size="xs" color="neutral" variant="ghost" :aria-label="`Edit ${name}`" @click="chosen = name" />
        <BaseButton icon="i-lucide-trash-2" size="xs" color="neutral" variant="ghost" :aria-label="`Remove ${name}`" @click="removeOwn(name)" />
      </div>
      <form class="icons-tab-address" @submit.prevent="addOwn">
        <BaseInput v-model="newName" size="xs" variant="soft" placeholder="a-name" aria-label="A new icon’s name" />
        <BaseButton type="submit" label="Add" icon="i-lucide-plus" size="xs" color="neutral" variant="soft" :disabled="!nameOk" />
      </form>
    </EditorSection>
    <EditorSection v-if="browsable" :label="setLabel ?? 'The set'">
      <BaseInput
        v-model="query"
        icon="i-lucide-search"
        :placeholder="`Search ${known.size} icons`"
        size="xs"
        variant="soft"
        aria-label="Search the set"
      />
      <BaseCaption v-if="!found.length" :text="`Nothing matches “${query}”.`" />
      <div class="icons-tab-grid">
        <IconTile v-for="icon in found" :key="icon.name" :name="icon.name" @click="copy(icon.name)">
          <template #glyph><Sigil :name="icon.name" :library="library" /></template>
        </IconTile>
      </div>
      <BaseCaption v-if="found.length >= 120" text="The first 120: search for more." />
      <BaseCaption text="Click one to copy its name." />
    </EditorSection>
    <EditorSection v-if="chosen" :label="chosen">
      <IconEdit :name="chosen" :known="known" :set-label="setLabel" />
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

.icons-tab-own {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  min-height: 1.75rem;
}

.icons-tab-own-glyph {
  display: flex;
  width: 1rem;
  height: 1rem;
}

.icons-tab-own-name {
  flex: 1;
  font-size: 0.75rem;
}

.icons-tab-own-replaces {
  color: var(--editor-text-muted);
  font-size: 0.6875rem;
}

.icons-tab-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(4.5rem, 1fr));
  gap: 0.25rem;
}
</style>
