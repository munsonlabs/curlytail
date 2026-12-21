<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { TemplateSide, TokenUpdate } from '@curlytail/core'
import { isTokenClash } from '@curlytail/core/editing'
import { BaseButton, BaseModal, BaseRadioGroup, DisabledReason } from '@curlytail/pegboard'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ updates: readonly TokenUpdate[]; cantEdit?: string; saving?: boolean }>()
const emit = defineEmits<{ save: [picks: Record<string, TemplateSide>] }>()

const picks = ref<Record<string, TemplateSide>>({})
watch(open, (opened) => opened && (picks.value = {}))
const pick = (token: string, side: unknown) => (picks.value = { ...picks.value, [token]: side as TemplateSide })

const clashes = computed(() => props.updates.filter(isTokenClash))
const followed = computed(() => props.updates.filter((update) => !isTokenClash(update)))
const said = (value: string | undefined) => value ?? 'nothing'
const clashItems = (update: TokenUpdate) => [
  { value: 'template', label: 'The template’s', description: said(update.now) },
  { value: 'library', label: 'Yours', description: update.library },
]

const updateOff = computed(() => {
  if (props.cantEdit) return props.cantEdit
  const left = clashes.value.filter((update) => !picks.value[update.token]).length
  return left ? `Pick a side for ${left === 1 ? 'the token you set' : `each of the ${left} tokens you set`} first` : undefined
})
</script>

<template>
  <BaseModal v-model:open="open" title="Review the look" description="The template has changed its look since this library last took it.">
    <template #body>
      <div class="look-review-body">
        <section v-if="clashes.length" aria-label="Tokens you set" class="look-review-part">
          <h3 class="look-review-heading">Tokens you set</h3>
          <BaseRadioGroup
            v-for="update in clashes"
            :key="update.token"
            :model-value="picks[update.token]"
            :legend="`${update.token}: the template’s was ${said(update.was)}`"
            :items="clashItems(update)"
            orientation="horizontal"
            variant="card"
            :disabled="!!cantEdit"
            @update:model-value="pick(update.token, $event)"
          />
        </section>
        <section v-if="followed.length" aria-label="Tokens that follow the template" class="look-review-part">
          <h3 class="look-review-heading">Tokens that follow the template’s</h3>
          <ul class="look-review-tokens">
            <li v-for="update in followed" :key="update.token" class="look-review-token">
              <code>{{ update.token }}</code>
              <span>{{ said(update.was) }} → {{ said(update.now) }}</span>
            </li>
          </ul>
        </section>
      </div>
    </template>
    <template #footer>
      <div class="look-review-actions">
        <DisabledReason v-slot="{ off }" :reason="updateOff">
          <BaseButton label="Update the look" icon="i-lucide-refresh-cw" :disabled="off" :loading="saving" @click="emit('save', picks)" />
        </DisabledReason>
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
.look-review-body,
.look-review-part {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.look-review-heading {
  font-size: 0.8125rem;
  font-weight: 600;
}
.look-review-tokens {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  font-size: 0.8125rem;
}
.look-review-token {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem;
  color: var(--editor-text-muted);
}
.look-review-actions {
  display: flex;
  width: 100%;
  justify-content: flex-end;
}
</style>
