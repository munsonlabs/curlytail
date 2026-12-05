<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, BaseInput } from '@munsonlabs/pegboard'
import { referenceFor } from '../../lib/api'
import ReferencePart from './ReferencePart.vue'
import { referenceGroups } from './scripts/referenceGroups'

const props = defineProps<{ names: string[] }>()
const reference = computed(() => referenceFor(props.names))
const query = ref('')
const filtering = computed(() => !!query.value.trim())
const shown = computed(() =>
  reference.value.map((part) => ({ part, groups: referenceGroups(part, query.value) })).filter(({ groups }) => !filtering.value || groups.length),
)
const sectionId = (name: string) => `reference-${name}`
// Not a link: the address is the playground's own, `#/<id>`.
const jumpTo = (name: string) => document.getElementById(sectionId(name))?.scrollIntoView({ block: 'start', behavior: 'smooth' })
</script>

<template>
  <div v-if="reference.length" class="api">
    <div class="api-tools">
      <nav v-if="reference.length > 1" class="api-chips" aria-label="Components on this page">
        <BaseButton
          v-for="part in reference"
          :key="part.name"
          size="xs"
          color="neutral"
          variant="soft"
          :label="part.name"
          class="api-chip"
          @click="jumpTo(part.name)"
        />
      </nav>
      <BaseInput v-model="query" type="search" size="sm" icon="i-lucide-search" placeholder="Filter by name" aria-label="Filter by name" />
    </div>
    <ReferencePart
      v-for="{ part, groups } in shown"
      :id="sectionId(part.name)"
      :key="part.name"
      :part="part"
      :groups="groups"
      :filtering="filtering"
    />
    <p v-if="!shown.length" class="api-none">Nothing here is named “{{ query.trim() }}”.</p>
  </div>
</template>

<style scoped src="./styles/ApiReference.css"></style>
