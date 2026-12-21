<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { AppPage, libraryKit, ModuleParts, readLibraryLook } from '@curlytail/editor'
import type { LibraryLook } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseIcon, BaseTooltip, CardGrid, CardGridSkeleton, SectionPill, formatBytes, useNotify, useToaster } from '@curlytail/pegboard'
import { EXTENSIONS_PATHS } from '../paths'
import type { ShownExtension } from '../types/index'
import type { Sent } from '../upload'
import type { ExtensionsStudioService } from './service'
import ExtensionAdd from './ExtensionAdd.vue'
import ExtensionCard from './ExtensionCard.vue'
import { HEAVY_EXTENSIONS, totalOf } from './extensionCard'
import { downloadExample } from './extensionExample'

const host = useHost()
const library = String(useRoute().params.library)
const toast = useToaster()
const notify = useNotify()
// The frame draws this page only once the library's app is in: its own blocks are added to that app's kit.
const own = host.service<ExtensionsStudioService>('extensions')!.forLibrary(library, host.appOf(library)!.kit)
const read = ref(false)
void own.extensionsRead.finally(() => (read.value = true))

const look = ref<LibraryLook>()
void readLibraryLook(host.client, library).then((found) => (look.value = found))
const kit = computed(() => libraryKit(own.kit.value, look.value ?? {}))
const extensions = own.extensions
const total = computed(() => totalOf(extensions.value))
const heavy = computed(() => total.value > HEAVY_EXTENSIONS)
const canAsk = host.partsAt('extensions-ask').length > 0
// A viewer looks: adding one, fetching one again and taking one off are off, saying who can.
const cantAdd = computed(() => host.access.whyNotCall(`POST ${EXTENSIONS_PATHS.extensions}`, library))
const cantTakeOff = computed(() => host.access.whyNotCall(`DELETE ${EXTENSIONS_PATHS.extension}`, library))

const adding = ref(false)
const busy = ref<string>()

const failedToast = (kept: ShownExtension) => ({
  title: `${kept.name} was kept, but didn’t load`,
  description: kept.failed,
  color: 'warning' as const,
  icon: 'i-lucide-circle-alert',
  actions: [{ label: 'Take it off', color: 'warning' as const, variant: 'outline' as const, onClick: () => void remove(kept) }],
})

async function add(sent: Sent) {
  adding.value = true
  try {
    const kept = await own.add(sent)
    if (!kept) return
    if (kept.failed) return void toast.add(failedToast(kept))
    toast.add({
      title: `${kept.name} adds ${kept.added?.join(', ') || 'nothing'}`,
      description:
        kept.dev !== undefined
          ? 'Drawn from your dev server, and again as it’s rebuilt. Add its zip in its place to publish.'
          : 'Its blocks are in the kit now, and go out with the next release.',
      icon: 'i-lucide-blocks',
    })
  } catch (error) {
    notify.failed(error)
  } finally {
    adding.value = false
  }
}

async function reload(entry: ShownExtension) {
  busy.value = entry.id
  try {
    if (entry.dev !== undefined) return void (await own.reloadDevLinks())
    const kept = await own.add({ url: entry.from! })
    if (kept?.failed) return void toast.add(failedToast(kept))
    toast.add(
      kept?.id === entry.id
        ? { title: `${entry.name} hasn’t changed`, icon: 'i-lucide-check' }
        : { title: `${entry.name} is its new build`, description: 'The next release brings it.', icon: 'i-lucide-refresh-cw' },
    )
  } catch (error) {
    notify.failed(error)
  } finally {
    busy.value = undefined
  }
}

async function remove(entry: ShownExtension) {
  busy.value = entry.id
  try {
    await own.remove(entry.id)
    toast.add({ title: `${entry.name} is off`, description: 'Releases out there keep it.', icon: 'i-lucide-trash-2' })
  } catch (error) {
    notify.failed(error)
  } finally {
    busy.value = undefined
  }
}
</script>

<template>
  <AppPage
    title="Extensions"
    :description="`Blocks of ${host.libraryName(library)}’s own, added to its app’s kit: a chart, a gauge, a map. Each is kept with the library, so a release brings the very code it went out with.`"
  >
    <section v-if="canAsk" class="extensions-ask">
      <ModuleParts place="extensions-ask" :library="library" :extensions="extensions" :kit="kit" :add="add" :cant-change="cantAdd" />
    </section>

    <CardGridSkeleton v-if="!read" :cards="3" label="Loading the extensions" />
    <section v-else class="extensions-group">
      <SectionPill label="Extensions" :count="extensions.length">
        <template #control>
          <BaseTooltip text="A web component in one file, with a README on how it’s made: change it, zip it, drop it below">
            <BaseButton label="Download an example" icon="i-lucide-download" size="xs" color="neutral" variant="soft" @click="downloadExample" />
          </BaseTooltip>
        </template>
      </SectionPill>
      <CardGrid>
        <ExtensionCard
          v-for="entry in extensions"
          :key="entry.id"
          :extension="entry"
          :kit="kit"
          :removing="busy === entry.id"
          :reloading="busy === entry.id"
          :cant-reload="cantAdd"
          :cant-remove="cantTakeOff"
          @remove="remove(entry)"
          @reload="reload(entry)"
        />
        <ExtensionAdd :busy="adding" :cant-add="cantAdd" @add="add" />
      </CardGrid>
      <p class="extensions-foot" :data-heavy="heavy || undefined">
        <template v-if="total">
          <BaseIcon :name="heavy ? 'i-lucide-triangle-alert' : 'i-lucide-package'" class="extensions-foot-icon" />
          Together {{ formatBytes(total) }}, which readers download with the library{{
            heavy ? ': heavy for a phone on a slow network. Take off one it doesn’t use.' : '.'
          }}
        </template>
        Each runs as part of the app: add only what you trust.
      </p>
    </section>
  </AppPage>
</template>

<style scoped>
.extensions-ask {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.extensions-group {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.extensions-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  color: var(--editor-text-muted);
}

.extensions-foot[data-heavy] {
  color: var(--editor-warning);
}

.extensions-foot-icon {
  width: 0.875rem;
  height: 0.875rem;
  flex-shrink: 0;
}
</style>
