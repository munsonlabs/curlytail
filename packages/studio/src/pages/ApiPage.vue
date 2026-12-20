<script setup lang="ts">
import { computed } from 'vue'
import { BaseBadge, Card, CopyButton, DataTable } from '@curlytail/pegboard'
import { AppPage } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { type RouteGroup, SERVER_ROUTES, type ServerRoute } from '@curlytail/sdk/api'
import { curlFor } from './apiReference'

const host = useHost()
const base = host.origin()
const library = computed(() => host.libraries.value[0]?.id ?? 'news')
const groups: RouteGroup[] = [...SERVER_ROUTES, ...host.modules.flatMap((module) => module.routes ?? [])]

const COLUMNS = [
  { key: 'method', label: 'Method', width: '5.5rem' },
  { key: 'path', label: 'Route' },
  { key: 'role', label: 'Needs', width: '6rem' },
]
const METHOD_COLOURS: Record<string, 'success' | 'info' | 'warning' | 'error'> = { GET: 'success', POST: 'info', PUT: 'warning', DELETE: 'error' }
const rowsOf = (group: RouteGroup) =>
  group.routes.map((route) => ({
    ...route,
    key: `${route.method} ${route.path}`,
    curl: curlFor(route, { base, library: library.value, locked: !group.open }),
  }))
type Row = ServerRoute & { key: string; curl: string }
</script>

<template>
  <AppPage
    title="API"
    description="Every route this studio answers, its own and each module’s, with a request to copy for each: for scripting the studio, or for an agent."
    :crumbs="[{ label: 'Settings', to: { name: 'settings' } }, { label: 'API' }]"
  >
    <p class="api-intro">
      What’s under <code>{{ base }}/published/</code> is open to anyone, as apps load it. Every other route is behind the studio’s lock: the requests
      send a token from <code>$CURLYTAIL_TOKEN</code>, one the studio’s sign-in provider gave, as <code>serverHeaders()</code> in
      <code>@curlytail/sdk/login</code> gets one by client credentials. In development, on this machine, there’s none. Each says the least role it
      needs: a viewer looks, an editor also changes drafts, a publisher also publishes, makes live and deletes.
    </p>
    <Card v-for="group in groups" :key="group.id" :title="group.title" :description="group.about" variant="raised">
      <template v-if="group.open" #actions><BaseBadge label="Open" color="success" variant="soft" size="sm" /></template>
      <DataTable :items="rowsOf(group)" :columns="COLUMNS" row-key="key" expandable :caption="group.title" size="sm">
        <template #cell-method="{ row }">
          <BaseBadge :label="(row as Row).method" :color="METHOD_COLOURS[(row as Row).method] ?? 'neutral'" variant="subtle" size="sm" />
        </template>
        <template #cell-path="{ row }">
          <span class="api-route">
            <code class="api-path">{{ (row as Row).path }}</code>
            <span class="api-does">{{ (row as Row).does }}</span>
          </span>
        </template>
        <template #cell-role="{ row }">
          <span v-if="(row as Row).role" class="api-role">{{ (row as Row).role }}</span>
        </template>
        <template #expanded="{ row }">
          <div class="api-request">
            <code class="api-curl">{{ (row as Row).curl }}</code>
            <CopyButton :text="(row as Row).curl" label="Copy" icon-only />
          </div>
        </template>
      </DataTable>
    </Card>
  </AppPage>
</template>

<style scoped>
.api-role {
  font-size: 0.75rem;
  color: var(--editor-text-muted);
}
.api-intro {
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--editor-text-muted);
}
.api-intro code,
.api-path,
.api-curl {
  font-family: var(--editor-font-mono);
  font-size: 0.75rem;
  color: var(--editor-text);
}
.api-route {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  white-space: normal;
}
.api-path {
  overflow-wrap: anywhere;
}
.api-does {
  color: var(--editor-text-muted);
}
.api-request {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}
.api-curl {
  flex: 1;
  min-width: 0;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
