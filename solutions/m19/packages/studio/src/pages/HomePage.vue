<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ModuleParts } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { libraryId } from './libraryId.js'

const host = useHost()
const name = ref('')
const problem = ref('')
const id = computed(() => libraryId(name.value))

async function refresh() {
  problem.value = ''
  await host.refreshLibraries().catch((error) => (problem.value = error.message))
}

async function create() {
  problem.value = ''
  try {
    await host.client.createLibrary(id.value, name.value.trim())
    await host.go({ name: 'dashboard', params: { library: id.value } })
  } catch (error) {
    problem.value = error.message
  }
}

onMounted(refresh)
</script>

<template>
  <h1 class="home-title">Libraries</h1>
  <p v-if="problem" class="home-problem" role="alert">{{ problem }}</p>
  <ul class="home-libraries">
    <li v-for="library in host.libraries.value" :key="library.id" class="home-library">
      <RouterLink :to="{ name: 'dashboard', params: { library: library.id } }">{{ library.name }}</RouterLink>
      <ModuleParts place="library-card" :library="library.id" />
    </li>
  </ul>
  <form class="home-new" @submit.prevent="create">
    <label class="home-new-label" for="new-library">New library</label>
    <input id="new-library" v-model="name" class="home-new-name" placeholder="Stories" />
    <button class="home-new-make" type="submit" :disabled="!id">Make {{ id }}</button>
  </form>
</template>

<style scoped>
.home-title {
  margin: 0 0 0.75rem;
  font-size: 1.4rem;
}
.home-problem {
  color: #dc2626;
}
.home-libraries {
  display: grid;
  gap: 0.5rem;
  padding: 0;
  list-style: none;
}
.home-library {
  padding: 0.75rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}
.home-new {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}
.home-new-name {
  font: inherit;
  padding: 0.3rem 0.5rem;
}
</style>
