<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, BaseFormField, BaseInput, DisabledReason, StatusRow, useAction } from '@curlytail/pegboard'
import { webAddressProblem } from '@munsonlabs/sitereader/names'
import { trimmed } from '../appList'
import type { LibraryApp, ReadLibraryApp } from '../types/index'

const props = withDefaults(
  defineProps<{
    app?: ReadLibraryApp
    named?: string
    edited?: boolean
    removable?: boolean
    save: (app: LibraryApp) => Promise<unknown>
    remove?: () => Promise<unknown>
    editWith?: () => Promise<unknown>
    cancel?: () => void
    // Why the person can't change the library's apps: then what would is off, saying so.
    cantChange?: string
  }>(),
  { app: undefined, named: '', edited: false, removable: true, remove: undefined, editWith: undefined, cancel: undefined, cantChange: undefined },
)

const name = ref(props.app?.name ?? props.named)
const address = ref(props.app?.address ?? '')
const editing = ref(!props.app)

const problem = computed(() => webAddressProblem(address.value))
const unchanged = computed(() => name.value.trim() === props.app?.name && address.value.trim() === props.app?.address)
const dotColour = computed(() => (props.app?.problem ? 'error' : props.app?.installed ? 'success' : 'neutral'))
const installed = computed(() => {
  const appJson = props.app?.installed?.appJson
  return appJson && { name: appJson.name, build: appJson.label ?? appJson.version }
})

const saving = useAction(() => props.save({ name: name.value.trim(), address: trimmed(address.value.trim()) }))
const busy = ref<'removing' | 'choosing'>()
async function busyWith(doing: 'removing' | 'choosing', action?: () => Promise<unknown>) {
  busy.value = doing
  try {
    await action?.()
  } finally {
    busy.value = undefined
  }
}

function stopEditing() {
  if (!props.app) return props.cancel?.()
  name.value = props.app.name
  address.value = props.app.address
  editing.value = false
}
</script>

<template>
  <li>
    <form v-if="editing" class="app-row-edit" @submit.prevent="saving.run">
      <BaseFormField label="Name" class="app-row-name-field">
        <BaseInput v-model="name" placeholder="Production" size="sm" class="app-row-input" :autofocus="!named" :disabled="!!cantChange" />
      </BaseFormField>
      <BaseFormField label="Address" :error="problem" class="app-row-address-field">
        <BaseInput
          v-model="address"
          type="url"
          placeholder="https://app.example.com/curlytail"
          size="sm"
          icon="i-lucide-globe"
          class="app-row-input"
          :autofocus="!!named"
          :disabled="!!cantChange"
        />
      </BaseFormField>
      <div class="app-row-actions">
        <DisabledReason v-slot="{ off }" :reason="cantChange">
          <BaseButton
            label="Save"
            type="submit"
            size="sm"
            color="neutral"
            :loading="saving.running"
            :disabled="off || unchanged || !name.trim() || !address.trim() || !!problem"
          />
        </DisabledReason>
        <BaseButton v-if="app || cancel" label="Cancel" size="sm" color="neutral" variant="ghost" @click="stopEditing" />
      </div>
    </form>

    <StatusRow
      v-else-if="app"
      :title="app.name"
      :badge="edited ? 'Edited with' : undefined"
      :detail="app.address"
      :error="app.problem"
      :color="dotColour"
    >
      <template v-if="installed" #note>{{ installed.name }} <code :title="app.installed?.version">{{ installed.build }}</code></template>
      <template #actions>
        <DisabledReason v-if="!edited" v-slot="{ off }" :reason="cantChange">
          <BaseButton
            label="Edit with this"
            size="sm"
            color="neutral"
            variant="ghost"
            :loading="busy === 'choosing'"
            :disabled="off"
            @click="busyWith('choosing', editWith)"
          />
        </DisabledReason>
        <DisabledReason v-slot="{ off }" :reason="cantChange">
          <BaseButton label="Edit" size="sm" color="neutral" variant="outline" :disabled="off" @click="editing = true" />
        </DisabledReason>
        <DisabledReason v-if="removable" v-slot="{ off }" :reason="cantChange">
          <BaseButton
            icon="i-lucide-trash-2"
            size="sm"
            color="neutral"
            variant="ghost"
            :aria-label="`Remove ${app.name}`"
            :loading="busy === 'removing'"
            :disabled="off"
            @click="busyWith('removing', remove)"
          />
        </DisabledReason>
      </template>
    </StatusRow>
  </li>
</template>

<style scoped>
.app-row-edit {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.5rem;
}
.app-row-name-field {
  flex: 1 1 8rem;
}
.app-row-address-field {
  flex: 4 1 16rem;
}
.app-row-input {
  width: 100%;
}
.app-row-actions {
  display: flex;
  gap: 0.25rem;
}
</style>
