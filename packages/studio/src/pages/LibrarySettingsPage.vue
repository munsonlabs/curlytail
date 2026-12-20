<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { AppPage, ModuleParts } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import LibrarySharing from '../components/LibrarySharing.vue'
import { sharedBy } from '../router/libraryTabs'

const library = String(useRoute().params.library)
const host = useHost()
const sharing = computed(() => sharedBy(host, library))
</script>

<template>
  <AppPage title="Settings" description="What this library is set up with: who it’s shared with, and each module’s part.">
    <LibrarySharing v-if="sharing" :library="library" />
    <ModuleParts place="library-settings" :library="library" />
  </AppPage>
</template>
