<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { BaseApp, DocsLayout } from '@curlytail/pegboard'
import { site } from 'virtual:docs-site'
import SiteFooter from './SiteFooter.vue'
import SiteLogo from './SiteLogo.vue'
import { SOURCE, pageAt, searchIndex, tabsFor, treeFor } from './navigation'
import { titleOf } from './pageTitle'

const route = useRoute()
const page = computed(() => pageAt(site, route.path))
const search = searchIndex(site)

watchEffect(() => {
  if (typeof document !== 'undefined') document.title = titleOf(page.value)
})
</script>

<template>
  <!-- The logo's green (SiteMark), so the site's links and buttons are the mark's colour. -->
  <BaseApp accent="#2e9460">
    <DocsLayout
      id="top"
      :tabs="tabsFor(site, page)"
      :groups="treeFor(site, page)"
      :headings="page?.tab ? page.headings : []"
      :search="search"
      :current="page?.path"
      :source="SOURCE"
    >
      <template #logo><SiteLogo /></template>
      <RouterView />
      <template #footer><SiteFooter /></template>
    </DocsLayout>
  </BaseApp>
</template>
