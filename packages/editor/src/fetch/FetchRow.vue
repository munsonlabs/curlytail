<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import type { FetchSpec } from '@curlytail/core'
import { fetchAnswer, fetchSpecUrl } from '@curlytail/core/editing'
import {
  BaseAlert,
  BaseButton,
  BaseCaption,
  BaseInput,
  BaseSelect,
  DescriptionList,
  EditorSection,
  EditorSegmented,
  InspectorRow,
  IssueList,
  NumberField,
  SuggestInput,
  useAction,
} from '@curlytail/pegboard'
import { listedIssues } from '../json/listedIssues'
import { samplePaths } from '../match/conditions'
import { useStudio } from '../state/createStudio'
import { answerPaths } from './answerPaths'
import { fetchUses, removeFetch, renameFetch, setFetch } from './fetchEdit'

const props = defineProps<{ name: string; spec: FetchSpec }>()
const studio = useStudio()
const set = (change: Partial<FetchSpec>) => studio.apply((draft) => setFetch(draft, props.name, change))
const typedIn = (event: Event) => (event.target as HTMLInputElement).value

const uses = computed(() => (studio.selected ? fetchUses(studio.selected, props.name) : 0))
const HOW = [
  { value: 'typed', label: 'Typed' },
  { value: 'bound', label: 'From the data' },
]
const how = computed({
  get: () => (props.spec.bind ? 'bound' : 'typed'),
  set: (next: string | number) => set(next === 'bound' ? { bind: { url: '' } } : { url: '' }),
})
const paths = computed(() => samplePaths([studio.sample]).map((each) => each.path))
const readers = computed(() => [
  { value: '@none', label: 'As JSON' },
  ...Object.keys(studio.kit.readers ?? {}).map((name) => ({ value: name, label: name })),
])
const problems = computed(() => listedIssues(studio.issues.filter((issue) => issue.message.startsWith(`Fetch "${props.name}"`))))

const answer = shallowRef<{ paths?: ReturnType<typeof answerPaths>; failed?: string }>()
const url = computed(() => fetchSpecUrl(props.spec, studio.sample))
const trying = useAction(async () => {
  try {
    const answered = await fetchAnswer(studio.kit, url.value!, { reader: props.spec.reader, context: studio.readerContext, data: studio.sample })
    answer.value = { paths: answerPaths(answered, `fetch.${props.name}.data`) }
  } catch (error) {
    answer.value = { failed: (error as Error).message }
  }
  if (studio.selectedId) studio.setTried(studio.selectedId, props.name, answer.value.paths ?? [])
})
const tryingNow = computed(() => trying.running)
const tryIt = () => void trying.run()
</script>

<template>
  <EditorSection :label="name" :data-fetch="name">
    <template #actions>
      <BaseButton
        icon="i-lucide-trash-2"
        size="xs"
        color="neutral"
        variant="ghost"
        :aria-label="`Remove ${name}`"
        @click="studio.apply((draft) => removeFetch(draft, name))"
      />
    </template>
    <div class="fetch-row">
      <InspectorRow label="Name">
        <template #default="{ id }">
          <BaseInput
            :id="id"
            size="xs"
            variant="soft"
            :model-value="name"
            :disabled="uses > 0"
            :title="uses ? `Read in ${uses} place${uses === 1 ? '' : 's'}: it keeps its name` : undefined"
            @change="studio.apply((draft) => renameFetch(draft, name, typedIn($event).trim()))"
          />
        </template>
      </InspectorRow>
      <EditorSegmented v-model="how" :items="HOW" label="Its URL" size="sm" />
      <BaseInput
        v-if="!spec.bind"
        size="xs"
        variant="soft"
        :model-value="spec.url ?? ''"
        placeholder="https://example.com/feed.json?id={{id}}"
        aria-label="Its URL"
        @change="set({ url: typedIn($event).trim() })"
      />
      <SuggestInput
        v-else
        size="xs"
        variant="soft"
        :items="paths"
        :model-value="spec.bind?.url ?? ''"
        placeholder="entry.url"
        aria-label="The data’s URL"
        @update:model-value="set({ bind: { url: String($event) } })"
      />
      <InspectorRow label="Again every">
        <NumberField
          label="s"
          :model-value="spec.every ?? ''"
          placeholder="never"
          @update:model-value="set({ every: $event === '' ? undefined : Number($event) })"
        />
      </InspectorRow>
      <InspectorRow v-if="readers.length > 1" label="Read by">
        <BaseSelect
          size="xs"
          variant="soft"
          :items="readers"
          :model-value="spec.reader ?? '@none'"
          aria-label="Read by"
          @update:model-value="set({ reader: $event === '@none' ? undefined : String($event) })"
        />
      </InspectorRow>
      <IssueList v-if="problems.length" :items="problems" />
      <BaseButton
        class="fetch-row-try"
        label="Try it"
        icon="i-lucide-play"
        size="xs"
        color="neutral"
        variant="soft"
        :disabled="!url || problems.length > 0"
        :loading="tryingNow"
        @click="tryIt"
      />
      <BaseCaption v-if="url" :text="`Asks ${url}`" />
      <BaseAlert v-if="answer?.failed" color="error" variant="soft" icon="i-lucide-circle-alert" :title="answer.failed" />
      <DescriptionList v-else-if="answer?.paths" class="fetch-row-answer" :items="answer.paths" />
    </div>
  </EditorSection>
</template>

<style scoped>
.fetch-row {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.fetch-row-try {
  align-self: flex-start;
}
</style>
