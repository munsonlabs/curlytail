<script setup lang="ts">
import { computed } from 'vue'
import type { Definition, IconSet, TokenValues } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { BaseBadge } from '@curlytail/pegboard'
import { changedParts, livePills, notLiveAsDrafted } from './live'
import type { ReleasesService } from './service'

// Under a library's name on its overview: which release is live, and what isn't live as drafted.
const props = defineProps<{ library: string; drafts: Definition[]; vars?: TokenValues; icons?: IconSet }>()
const releases = useHost().service<ReleasesService>('releases')!
const live = releases.useLive(props.library)
// Read before it's drawn, so the overview's pills (in a Suspense) come in together, none moving another.
await live.read().catch(() => undefined)
const pills = computed(() =>
  livePills(live.release, notLiveAsDrafted(live.widgets, props.drafts).length, changedParts(live, { vars: props.vars, icons: props.icons })),
)
</script>

<template>
  <BaseBadge v-for="pill in pills" :key="pill.label" :color="pill.color" variant="quiet" :icon="pill.icon" :label="pill.label" />
</template>
