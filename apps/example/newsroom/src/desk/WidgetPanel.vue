<script setup lang="ts">
import { ref } from 'vue'
import { BaseApp, BaseButton } from '@curlytail/pegboard'
import { createClient } from '@curlytail/sdk/client'
import { CurlytailEditor } from '@curlytail/studio/editor'
import { visualEditing } from '@curlytail/studio/modules/inspector'
import { developmentBridge } from 'example-bridge'
import { editions, exampleKit, samples } from 'example-kit'
import { useNewsroom } from '../newsroom'
import { useLibraryDrafts } from './libraryDrafts'

const props = defineProps<{ library: string; widget: string }>()

const { api, signIn } = useNewsroom()
const client = createClient({ base: api, headers: signIn.headers, unauthorized: () => void signIn.signIn(location.pathname) })
const drafts = useLibraryDrafts(client, props.library)
void drafts.load()

// Opened on the one widget; the library's others are there for the components it's made of.
const selectedId = ref(props.widget)
// Visual editing, as the studio's inspector gives it: its Design panel and its layers.
const plugins = [visualEditing()]
// What a widget reads, from a pretend native side with the app’s samples, as the studio's entry gives it.
const context = developmentBridge({ stories: samples, editions }) as unknown as Record<string, unknown>
</script>

<template>
  <section class="widget-panel">
    <p v-if="drafts.missing.value" class="widget-panel-note">
      There’s no {{ library }} library yet. Make it in the <RouterLink to="/studio/">studio</RouterLink>, naming the news app’s install as its app.
    </p>
    <p v-else-if="!drafts.saved.value" class="widget-panel-note">{{ drafts.problem.value || 'Loading…' }}</p>
    <div v-else class="widget-panel-editor">
      <BaseApp contained>
        <CurlytailEditor
          v-model:widgets="drafts.widgets.value"
          v-model:selected-id="selectedId"
          :kit="exampleKit"
          :samples="samples"
          :context="context"
          :plugins="plugins"
          :tour="false"
          mode="simple"
        >
          <template #actions>
            <span v-if="drafts.problem.value" class="widget-panel-problem">{{ drafts.problem.value }}</span>
            <BaseButton size="sm" :disabled="!drafts.changed.value" :loading="drafts.saving.value" @click="drafts.save()">
              {{ drafts.changed.value ? 'Save' : 'Saved' }}
            </BaseButton>
          </template>
        </CurlytailEditor>
      </BaseApp>
    </div>
  </section>
</template>

<style scoped>
.widget-panel {
  height: 100%;
}
.widget-panel-note {
  margin: 0;
  padding: 24px;
}
.widget-panel-editor {
  height: 100%;
  overflow: hidden;
  border-radius: 12px;
}
.widget-panel-problem {
  color: var(--editor-error);
  font-size: 13px;
}
</style>
