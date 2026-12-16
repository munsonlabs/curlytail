<script setup lang="ts">
import { computed } from 'vue'
import { useEditor } from '@curlytail/editor'
import { BaseInput, BaseSwitch, EditorSection, InspectorRow } from '@curlytail/pegboard'
import { settingsOf, withSetting } from './settings'

const editor = useEditor()
const settings = computed(() => settingsOf(editor.selected))
const set = (name: string, value: boolean | string) => editor.selected && editor.apply(withSetting(editor.selected, name, value))
</script>

<template>
  <EditorSection v-if="settings.length" label="Settings" class="editor-fields">
    <InspectorRow v-for="setting in settings" :key="setting.name" :label="setting.name" code>
      <template #default="{ id }">
        <BaseSwitch
          v-if="setting.control === 'switch'"
          :id="id"
          size="sm"
          :model-value="Boolean(setting.value)"
          @update:model-value="set(setting.name, $event)"
        />
        <BaseInput
          v-else
          :id="id"
          size="xs"
          variant="soft"
          :type="setting.control === 'number' ? 'number' : 'text'"
          :model-value="String(setting.value)"
          @change="set(setting.name, ($event.target as HTMLInputElement).value)"
        />
      </template>
    </InspectorRow>
    <p class="widget-settings-note">How it starts for every reader. What they do after is theirs.</p>
  </EditorSection>
</template>

<style scoped>
.widget-settings-note {
  color: var(--editor-text-dimmed);
  font-size: 0.6875rem;
}
</style>
