<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { LayoutDefinition } from '@curlytail/core'
import { useStudio } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { changesSince, iconsChangedSince, layoutsChangedSince, themeChangedSince } from './changes'
import { draftsAre } from './live'
import PublishPopover from './PublishPopover.vue'
import type { ReleasesService } from './service'
import { usePublish } from './usePublish'

// Publish in the editor's toolbar: what the editor has open, its look and icons too, with the layouts as the server
// has them, which go out with the widgets.
const props = defineProps<{ releases: ReleasesService; library: string }>()
const studio = useStudio()
const host = useHost()
const live = props.releases.useLive(props.library)
const preview = props.releases.useChannel(props.library, 'preview')
const { publishing, publish } = usePublish({ releases: props.releases, client: host.client, library: props.library, kit: () => studio.kit })

const open = ref(false)
const layouts = ref<LayoutDefinition[]>()
const since = computed(() => changesSince(studio.widgets, live.widgets))
const parts = computed(() => ({
  theme: themeChangedSince(live.vars, studio.vars),
  icons: iconsChangedSince(live.icons, studio.icons),
  layouts: !!layouts.value && layoutsChangedSince(live.layouts, layouts.value),
}))
const publishedAs = computed(() => {
  const drafted = { widgets: studio.widgets, vars: studio.vars, icons: studio.icons, layouts: layouts.value }
  const newest = props.releases.published.releases[0]?.number
  return preview.release && preview.release === newest && layouts.value && draftsAre(preview, drafted) ? preview.release : undefined
})
// What's live may have moved since, and the layouts are edited elsewhere: each read again as it opens.
watch(open, async (opened) => {
  if (!opened) return
  void live.read().catch(() => undefined)
  void preview.read().catch(() => undefined)
  try {
    layouts.value = await props.releases.draftedLayouts(props.library)
  } catch (error) {
    notify.failed(error)
  }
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
    :cant-publish="host.access.whyNot('publisher', library)"
    @publish="(note) => publish(note, { widgets: [...studio.widgets], vars: studio.vars, icons: studio.icons })"
  />
</template>
