<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, NameIdModal } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const open = ref(false)
const name = ref('')
const id = ref('')
const pages = ref<{ name: string; id: string }[]>([{ name: 'Home', id: 'home' }])
const taken = (value: string) => pages.value.some((page) => page.id === value)

function create() {
  pages.value = [...pages.value, { name: name.value, id: id.value }]
  open.value = false
  name.value = ''
  id.value = ''
}
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Make one">
      <BaseButton color="neutral" variant="outline" icon="i-lucide-plus" label="New page" @click="open = true" />
    </SpecimenRow>
    <SpecimenRow label="The pages, by name and id (an id taken already is refused)">
      <ul class="name-id-demo-pages">
        <li v-for="page in pages" :key="page.id" class="name-id-demo-page">
          {{ page.name }}<code class="name-id-demo-id">{{ page.id }}</code>
        </li>
      </ul>
    </SpecimenRow>
  </SpecimenSheet>

  <NameIdModal
    v-model:open="open"
    v-model:name="name"
    v-model:id="id"
    title="New page"
    id-description="What it's kept under. It can't be changed later."
    :error="taken(id) ? 'There’s a page with that id already.' : undefined"
    @create="create"
  />
</template>

<style scoped>
.name-id-demo-pages {
  display: grid;
  gap: 0.25rem;
  min-width: 16rem;
  list-style: none;
}
.name-id-demo-page {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.375rem 0.625rem;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
  font-size: 0.8125rem;
}
.name-id-demo-id {
  font-family: var(--editor-font-mono);
  color: var(--editor-text-muted);
}
</style>
