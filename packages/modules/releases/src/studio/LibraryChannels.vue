<script setup lang="ts">
import { computed } from 'vue'
import { BaseTooltip, StatusDot } from '@curlytail/pegboard'
import type { Channels } from '../types/index'

// On a library's card on home: what's on Preview and live, from the library's summary, read with every other's at once.
const props = defineProps<{ library: string; summary?: { releases?: { channels?: Channels } } }>()
const channels = computed(() => props.summary?.releases?.channels ?? {})
</script>

<template>
  <div class="library-channels">
    <BaseTooltip v-if="channels.preview" :text="`Release ${channels.preview.release} is on Preview`">
      <StatusDot color="primary">r{{ channels.preview.release }}</StatusDot>
    </BaseTooltip>
    <BaseTooltip :text="channels.live ? `Release ${channels.live.release} is live` : 'Nothing live yet'">
      <StatusDot :color="channels.live ? 'success' : 'neutral'" :halo="!!channels.live">
        {{ channels.live ? `r${channels.live.release}` : 'Not live' }}
      </StatusDot>
    </BaseTooltip>
  </div>
</template>

<style scoped>
.library-channels {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}
</style>
