<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, BaseCaption, BaseInput, BasePopover, BaseSwitch, BaseTooltip, InspectorRow } from '@curlytail/pegboard'
import { readTyped } from './readTyped'

const props = defineProps<{ context: Record<string, unknown> }>()

const isPlain = (value: unknown) => value === null || ['string', 'number', 'boolean'].includes(typeof value)
const names = computed(() => Object.keys(props.context).filter((name) => isPlain(props.context[name])))
const set = (name: string, value: unknown) => (props.context[name] = value)
const typed = (event: Event) => readTyped((event.target as HTMLInputElement).value)

const newName = ref('')
const newValue = ref('')
function add() {
  const name = newName.value.trim()
  if (!name) return
  set(name, readTyped(newValue.value))
  newName.value = ''
  newValue.value = ''
}
</script>

<template>
  <BasePopover :content="{ side: 'top', sideOffset: 8 }">
    <BaseTooltip text="Who’s reading: the app’s context">
      <BaseButton class="context-popover-button" icon="i-lucide-user-cog" color="neutral" variant="ghost" aria-label="Who’s reading" />
    </BaseTooltip>
    <template #content>
      <div class="context-popover">
        <BaseCaption text="Who the canvas draws for: the app’s context, as widgets read it. Change a value to see what that reader gets." />
        <div class="context-popover-rows">
          <InspectorRow v-for="name in names" :key="name" :label="name" code :data-context="name">
            <template #default="{ id }">
              <BaseSwitch
                v-if="typeof context[name] === 'boolean'"
                :id="id"
                size="sm"
                :model-value="context[name] as boolean"
                @update:model-value="set(name, $event)"
              />
              <BaseInput v-else :id="id" size="xs" variant="soft" :model-value="String(context[name] ?? '')" @change="set(name, typed($event))" />
            </template>
          </InspectorRow>
        </div>
        <form class="context-popover-add" @submit.prevent="add">
          <BaseInput v-model="newName" size="xs" placeholder="name" aria-label="A value’s name" />
          <BaseInput v-model="newValue" size="xs" placeholder="value" aria-label="Its value" />
          <BaseButton type="submit" icon="i-lucide-plus" size="xs" color="neutral" variant="soft" aria-label="Add the value" />
        </form>
      </div>
    </template>
  </BasePopover>
</template>

<style scoped>
.context-popover {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: min(20rem, calc(100vw - 2rem));
  padding: 0.75rem;
}

.context-popover-rows {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.context-popover-add {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 0.25rem;
}
</style>
