<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { cleanSvg, iconLibraryFor } from '@curlytail/core/icon'
import { BaseButton, BaseCaption, BaseInput, BaseTextarea, IconTile, InspectorRow } from '@curlytail/pegboard'
import { nearestIcons, sureIcon } from '@curlytail/sdk/checks'
import { Sigil } from '@munsonlabs/sigil/vue'
import { useStudio } from '../state/createStudio'
import { withCustom, withMap } from './iconSet'

const props = withDefaults(defineProps<{ name: string; known?: ReadonlySet<string>; setLabel?: string }>(), {
  known: () => new Set(),
  setLabel: 'the set',
})
const studio = useStudio()
const library = computed(() => iconLibraryFor(studio.kit))
const drawnAs = ref('')
const svg = ref('')
watch(
  () => props.name,
  (name) => {
    drawnAs.value = studio.icons.map?.[name] ?? ''
    svg.value = studio.icons.custom?.[name] ?? ''
  },
  { immediate: true },
)

const mapTo = () => studio.setIcons(withMap(studio.icons, props.name, drawnAs.value.trim()))

// What the set likely calls an icon it hasn't got, the one it surely means first.
const notInSet = computed(() => props.known.size > 0 && !props.known.has(props.name) && !studio.icons.custom?.[props.name])
const sure = computed(() => (notInSet.value ? sureIcon(props.name, props.known) : undefined))
const suggested = computed(() =>
  notInSet.value ? [...new Set([sure.value, ...nearestIcons(props.name, props.known, 8)].filter((name): name is string => !!name))] : [],
)
const notInSetSaid = computed(() => {
  const mapped = studio.icons.map?.[props.name]
  if (mapped) return `Not in ${props.setLabel}, so drawn as its ${mapped}.`
  return suggested.value.length
    ? `Not in ${props.setLabel}: draw it as one it has.`
    : `Not in ${props.setLabel}, and nothing it has is near: type one it has, or use your own SVG.`
})
function drawAs(theirs: string) {
  drawnAs.value = theirs
  mapTo()
}
async function keep() {
  const clean = await cleanSvg(svg.value)
  if (!clean) return studio.notify('That isn’t an SVG: nothing was kept.', 'error')
  svg.value = clean
  studio.setIcons(withCustom(studio.icons, props.name, clean))
}
const remove = () => studio.setIcons(withCustom(studio.icons, props.name))
</script>

<template>
  <div class="icon-edit">
    <template v-if="notInSet">
      <BaseCaption :text="notInSetSaid" />
      <div v-if="suggested.length" class="icon-edit-suggested">
        <IconTile
          v-for="theirs in suggested"
          :key="theirs"
          :name="theirs"
          :selected="studio.icons.map?.[name] === theirs"
          v-bind="theirs === sure ? { mark: 'primary', markLabel: 'The likeliest' } : {}"
          @click="drawAs(theirs)"
        >
          <template #glyph><Sigil :name="theirs" :library="library" /></template>
        </IconTile>
      </div>
    </template>
    <InspectorRow v-if="studio.icons.base" label="Drawn as">
      <template #default="{ id }">
        <BaseInput :id="id" v-model="drawnAs" size="xs" variant="soft" :placeholder="name" @change="mapTo" />
      </template>
    </InspectorRow>
    <BaseTextarea
      v-model="svg"
      class="icon-edit-svg"
      :rows="4"
      size="xs"
      placeholder="Paste an SVG of your own"
      :aria-label="`${name} as an SVG of your own`"
    />
    <div class="icon-edit-actions">
      <BaseButton v-if="studio.icons.custom?.[name]" label="Use the set’s" size="xs" color="neutral" variant="ghost" @click="remove" />
      <BaseButton label="Keep this SVG" size="xs" color="neutral" variant="soft" :disabled="!svg.trim()" @click="keep" />
    </div>
  </div>
</template>

<style scoped>
.icon-edit {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.icon-edit-suggested {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(4.5rem, 1fr));
  gap: 0.25rem;
}

.icon-edit-actions {
  display: flex;
  gap: 0.25rem;
  justify-content: flex-end;
}
</style>
