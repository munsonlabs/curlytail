<script setup lang="ts">
import { ref, watch } from 'vue'
import type { LayoutDefinition } from '@curlytail/core'
import { useStudio } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { RELEASES_PATHS } from '../paths'
import PublishPopover from './PublishPopover.vue'
import type { ReleasesService } from './service'
import { usePublish } from './usePublish'
import { usePublishState } from './usePublishState'

// Publish in the editor's toolbar: what the editor has open, its look and icons too, with the layouts as the server
// has them, which go out with the widgets.
const props = defineProps<{ releases: ReleasesService; library: string }>()
const studio = useStudio()
const host = useHost()
const { publishing, publish } = usePublish({ releases: props.releases, client: host.client, library: props.library, kit: () => studio.kit })

const open = ref(false)
const layouts = ref<LayoutDefinition[]>()
const { live, preview, since, parts, publishedAs } = usePublishState(props.releases, props.library, () => ({
  widgets: studio.widgets,
  vars: studio.vars,
  icons: studio.icons,
  layouts: layouts.value,
}))
// What's live may have moved since, and the layouts are edited elsewhere: each read again as it opens.
watch(open, async (opened) => {
  if (!opened) return
  void live.read().catch(() => undefined)
  void preview.read().catch(() => undefined)
  layouts.value = await props.releases.draftedLayouts(props.library)
})
</script>

<template>
  <PublishPopover
    v-model:open="open"
    :compact="studio.compact >= 6"
    :since="since"
    :parts="parts"
    :published-as="publishedAs"
    :publishing="publishing"
    :cant-publish="host.access.whyNotCall(`POST ${RELEASES_PATHS.releases}`, library)"
    @publish="(note) => publish(note, { widgets: [...studio.widgets], vars: studio.vars, icons: studio.icons })"
  />
</template>
