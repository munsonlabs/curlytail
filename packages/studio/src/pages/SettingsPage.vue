<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { BaseAlert, BaseButton, BaseFormField, BaseIcon, BaseInput, Card, useAction, useNotify } from '@curlytail/pegboard'
import { AppPage, lazy } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { PATHS } from '@curlytail/sdk/api'
import BrandingSettings from '../components/BrandingSettings.vue'
import DeletedLibraries from '../components/DeletedLibraries.vue'
import { webAddressProblem } from '@munsonlabs/sitereader/names'
import { type AddressRow, addressRows } from './settings'

const notify = useNotify()
const { access, modules, servicesWith, settings } = useHost()
// The studio's own are a publisher's to change: anyone else sees them as they are.
const cantChange = computed(() => access.whyNotCall(`PUT ${PATHS.settings}`))
const sections = modules.flatMap((module) => (module.settings ? [{ name: module.name, part: lazy(module.settings) }] : []))

const rows = computed(() => [
  ...addressRows({ feedUrl: settings.builtFeed }),
  ...servicesWith<{ addressRows(): AddressRow[] }>('addressRows').flatMap((each) => each.addressRows()),
])
const saved = computed(() => settings.part<Record<string, string>>('addresses') ?? {})
const typed = ref<Record<string, string>>({})
watch(saved, (kept) => (typed.value = Object.fromEntries(rows.value.map((row) => [row.name, kept[row.name] ?? '']))), {
  immediate: true,
  deep: true,
})
const problems = computed(() => Object.fromEntries(rows.value.map((row) => [row.name, webAddressProblem(typed.value[row.name])])))
const changed = computed(() => rows.value.some((row) => (typed.value[row.name] ?? '') !== (saved.value[row.name] ?? '')))
const save = useAction(async () => {
  try {
    const kept = Object.fromEntries(Object.entries(typed.value).flatMap(([name, address]) => (address.trim() ? [[name, address.trim()]] : [])))
    await settings.savePart('addresses', kept)
    notify('Addresses saved')
  } catch (error) {
    notify.failed(error, 'The addresses weren’t saved')
  }
})
</script>

<template>
  <AppPage
    title="Settings"
    description="This studio’s own, for everyone using it: its branding, each module’s, where it opens what you publish, and the libraries deleted lately."
  >
    <div class="settings-page">
      <BaseAlert v-if="cantChange" color="neutral" variant="subtle" icon="i-lucide-lock" title="Yours to look at" :description="cantChange" />
      <BaseAlert
        v-if="settings.readProblem.value"
        color="error"
        variant="subtle"
        icon="i-lucide-triangle-alert"
        title="Not read"
        :description="settings.readProblem.value"
      />
      <fieldset class="settings-fields" :disabled="!!cantChange || !!settings.readProblem.value">
        <BrandingSettings />
        <component :is="section.part" v-for="section in sections" :key="section.name" :name="section.name" />

        <Card
          title="Addresses"
          description="Where the studio opens what’s published. Kept on the studio’s server; left empty, it uses the one it’s built with. {library} in an address is the library’s id."
          icon="i-lucide-link"
          variant="raised"
        >
          <form class="settings-form" @submit.prevent="save.run">
            <BaseFormField
              v-for="row in rows"
              :key="row.name"
              :label="row.label"
              :description="row.description"
              :icon="row.icon"
              :error="problems[row.name]"
              :help="typed[row.name] ? undefined : row.built ? `Built with ${row.built}` : 'None: nothing to open until it has one.'"
              orientation="horizontal"
            >
              <BaseInput v-model="typed[row.name]" type="url" :placeholder="row.built ?? 'https:'" class="settings-field" />
            </BaseFormField>
            <div class="settings-actions">
              <BaseButton
                label="Save"
                type="submit"
                size="sm"
                color="neutral"
                :loading="save.running"
                :disabled="!changed || Object.values(problems).some(Boolean)"
              />
            </div>
          </form>
        </Card>
      </fieldset>

      <DeletedLibraries />

      <RouterLink v-slot="{ href, navigate }" :to="{ name: 'api' }" custom>
        <Card
          as="a"
          :href="href"
          variant="raised"
          title="API"
          description="Every route this studio answers, with a request to copy for each."
          icon="i-lucide-terminal"
          @click="navigate"
        >
          <template #actions><BaseIcon name="i-lucide-chevron-right" /></template>
        </Card>
      </RouterLink>
    </div>
  </AppPage>
</template>

<style scoped>
/* Its cards' corners, as every card on a page has them. */
.settings-page {
  display: contents;
  --card-radius: 0.875rem;
}
.settings-fields {
  display: contents;
}
.settings-form {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.settings-field {
  width: 100%;
}
.settings-actions {
  display: flex;
  justify-content: flex-end;
}
</style>
