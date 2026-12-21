<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Definition } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { BaseSkeleton, BaseSlideover, LineDiff, type SavedVersion, VersionHistory, useNotify, useToaster } from '@curlytail/pegboard'
import type { ReleasesClient, WidgetVersion } from '../client'
import { RELEASES_PATHS } from '../paths'

// A widget's published versions, each against its draft; one put back is the draft again, live with the next publish.
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ client: ReleasesClient; library: string; definition: Definition }>()
const emit = defineEmits<{ rolledBack: [widgets: Definition[]] }>()
const host = useHost()
const toast = useToaster()
const notify = useNotify()

const published = ref<WidgetVersion[]>([])
const loaded = ref(false)
const versions = computed((): SavedVersion[] =>
  published.value.map((each) => ({ id: each.version, at: each.publishedAt, label: `Version ${each.version}`, detail: `Release ${each.release}` })),
)
const live = computed(() => published.value.find((each) => each.live)?.version)
const picked = ref<string | number>()
const pickedDefinition = ref<Definition>()

async function load() {
  loaded.value = false
  published.value = await props.client.versions(props.library, props.definition.id)
  picked.value = published.value[0]?.version
  loaded.value = true
}
watch(open, (opened) => opened && void load().catch((error) => notify.failed(error)), { immediate: true })

watch(picked, async (version) => {
  pickedDefinition.value = undefined
  if (typeof version !== 'number') return
  try {
    const read = await props.client.version(props.library, props.definition.id, version)
    // Another picked since is the one shown, however its read ended.
    if (picked.value === version) pickedDefinition.value = read
  } catch (error) {
    notify.failed(error)
  }
})

const json = (value: unknown) => JSON.stringify(value, null, 2)
const same = computed(() => !!pickedDefinition.value && json(pickedDefinition.value) === json(props.definition))

const rollingBack = ref(false)
async function rollback(version: SavedVersion) {
  rollingBack.value = true
  try {
    emit('rolledBack', await props.client.rollback(props.library, props.definition.id, Number(version.id)))
    toast.add({ title: `Version ${version.id} is the draft again`, description: 'Publish to make it live.', icon: 'i-lucide-undo-2' })
    open.value = false
  } catch (error) {
    notify.failed(error, 'Couldn’t put it back')
  } finally {
    rollingBack.value = false
  }
}
</script>

<template>
  <BaseSlideover
    v-model:open="open"
    :title="definition.name ?? definition.id"
    :description="`Every published version of ${definition.name ?? definition.id}, against its draft.`"
    :ui="{ content: 'widget-history' }"
  >
    <template #body>
      <VersionHistory
        v-model:picked="picked"
        :versions="versions"
        :current="live"
        current-label="live"
        variant="plain"
        label="Published versions"
        restore-label="Put it back"
        :restoring="rollingBack"
        :restore-disabled="!host.access.canCall(`POST ${RELEASES_PATHS.rollback}`, library) || !pickedDefinition || same"
        :loading="!loaded"
        empty-title="Never published"
        empty-description="Publish, and each version it goes out in is here."
        @restore="rollback"
      >
        <template #picked>
          <LineDiff
            v-if="pickedDefinition"
            :before="json(pickedDefinition)"
            :after="json(definition)"
            :label="`Version ${picked} against the draft`"
          />
          <BaseSkeleton v-else class="widget-history-reading" />
        </template>
      </VersionHistory>
    </template>
  </BaseSlideover>
</template>

<style scoped>
:global(.widget-history) {
  max-width: min(56rem, 100vw);
}
.widget-history-reading {
  height: 12rem;
}
</style>
