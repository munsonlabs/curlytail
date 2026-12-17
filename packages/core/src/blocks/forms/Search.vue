<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Search',
  label: 'Search box',
  icon: 'i-lucide-search',
  group: 'Forms',
  container: false,
  clickable: false,
  props: {
    placeholder: { type: 'string', default: 'Search', accepts: ['string'] },
    sorts: { type: 'string', default: '', accepts: ['list'] },
    sort: { type: 'string', default: '', accepts: ['string'] },
    allowEmpty: { type: 'boolean', default: false, accepts: ['boolean'] },
    bar: { type: 'boolean', default: false },
  },
  events: { search: { description: 'Submitted: { query, sort }, the words and the order picked' } },
  tokens: [
    { name: 'search-border', default: 'var(--w-border)', description: 'Round the bar' },
    { name: 'search-radius', default: 'var(--w-radius-full)', description: 'The bar’s corners' },
    { name: 'search-divider', default: 'var(--w-border)', description: 'Between the bar’s words and its order' },
    { name: 'search-submit', default: 'var(--w-accent)', description: 'The bar’s button' },
    { name: 'search-submit-text', default: 'var(--w-accent-contrast)' },
    { name: 'search-focus', default: 'var(--w-text)', description: 'The bar’s button while it’s being typed in' },
    { name: 'search-focus-text', default: 'var(--w-bg)' },
  ],
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { SearchQuery } from '../../types'
import { blockProps, toText } from '../builtin/shared'

defineOptions({ name: 'CurlytailSearch' })
const props = defineProps(blockProps(spec))
const emit = defineEmits<{ search: [query: SearchQuery] }>()

interface Sort {
  value: string
  label: string
}

const toSort = (given: unknown): Sort | undefined => {
  const { value, label } = (given ?? {}) as { value?: unknown; label?: unknown }
  const named = toText(value)
  return named ? { value: named, label: toText(label) || named } : undefined
}

const query = ref('')
const sorts = computed(() => (Array.isArray(props.sorts) ? props.sorts.flatMap((given) => toSort(given) ?? []) : []))
const picked = ref(toText(props.sort))
watch(
  () => props.sort,
  (sort) => (picked.value = toText(sort)),
)
// The order picked while it's one of the sorts, else the first: a sort given late, or none of them, never leaves it blank.
const order = computed({
  get: () => (sorts.value.some((sort) => sort.value === picked.value) ? picked.value : (sorts.value[0]?.value ?? '')),
  set: (value: string) => (picked.value = value),
})
const hasQuery = computed(() => query.value.trim() !== '')
const canSubmit = computed(() => hasQuery.value || !!props.allowEmpty)

function submit(): void {
  if (canSubmit.value) emit('search', { query: query.value.trim(), ...(order.value && { sort: order.value }) })
}
</script>

<template>
  <form class="w-search" :class="{ 'is-bar': props.bar }" role="search" @submit.prevent="submit">
    <div class="w-search-fields">
      <span class="w-search-box">
        <input v-model="query" type="search" :placeholder="toText(props.placeholder)" aria-label="Search" />
        <button v-if="hasQuery" type="button" class="w-search-clear" aria-label="Clear" @click="query = ''">×</button>
      </span>
      <select v-if="sorts.length" v-model="order" aria-label="Order">
        <option v-for="sort in sorts" :key="sort.value" :value="sort.value">{{ sort.label }}</option>
      </select>
      <button type="submit" class="w-search-submit" :disabled="!canSubmit" aria-label="Search">
        <svg v-if="props.bar" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <template v-else>Search</template>
      </button>
    </div>
  </form>
</template>

<style>
.w-search-fields {
  display: flex;
  flex-wrap: wrap;
  gap: var(--w-space-2);
  align-items: center;
}

.w-search-box {
  position: relative;
  display: flex;
  flex: 1 1 12rem;
  min-width: 0;
}

.w-search :where(input, select) {
  min-height: 2.25rem;
  padding: 0 var(--w-space-3);
  border: 1px solid var(--w-border);
  border-radius: var(--w-radius-md);
  background: var(--w-surface);
  color: var(--w-text);
  font: inherit;
  font-size: var(--w-body-size);
}

.w-search input {
  flex: 1;
  min-width: 0;
  padding-right: 2rem;
}

/* As wide as the order it shows, so the words keep the rest. */
.w-search select {
  flex: none;
  field-sizing: content;
}

/* Its own clear button, the same in every browser, not the browser's as well. */
.w-search input::-webkit-search-cancel-button {
  appearance: none;
}

.w-search-clear {
  position: absolute;
  top: 50%;
  right: var(--w-space-2);
  transform: translateY(-50%);
  border: 0;
  background: none;
  color: var(--w-muted);
  font: inherit;
  font-size: 1.1em;
  cursor: pointer;
}

.w-search-submit {
  min-height: 2.25rem;
  padding: 0 var(--w-space-3);
  border: 0;
  border-radius: var(--w-radius-md);
  background: var(--w-accent);
  color: var(--w-accent-contrast);
  font: inherit;
  font-weight: var(--w-weight-bold);
  cursor: pointer;
}

.w-search-submit:disabled {
  opacity: 0.5;
  cursor: default;
}

.w-search-submit svg {
  width: 1rem;
  height: 1rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.5;
  stroke-linecap: round;
}

/* The bar: one field, its parts divided inside it, in the kit's search tokens, laid out to its own width. */
.w-search.is-bar {
  container-type: inline-size;
}

.w-search.is-bar .w-search-fields {
  flex-wrap: nowrap;
  gap: 0;
  align-items: stretch;
  overflow: hidden;
  border: 1px solid var(--w-search-border);
  border-radius: var(--w-search-radius);
  background: var(--w-bg);
}

.w-search.is-bar :where(input, select) {
  min-height: 3rem;
  border: 0;
  border-radius: 0;
  background: transparent;
}

.w-search.is-bar .w-search-box {
  flex: 1 1 0;
}

.w-search.is-bar input {
  padding-left: var(--w-space-4);
}

.w-search.is-bar select {
  padding-left: var(--w-space-4);
  background: linear-gradient(var(--w-search-divider), var(--w-search-divider)) left center / 1px 1.5rem no-repeat;
}

.w-search.is-bar .w-search-submit {
  display: grid;
  flex: none;
  place-items: center;
  min-width: 3rem;
  padding: 0;
  border-radius: 0;
  background: var(--w-search-submit);
  color: var(--w-search-submit-text);
}

.w-search.is-bar:focus-within .w-search-submit {
  background: var(--w-search-focus);
  color: var(--w-search-focus-text);
}

.w-search.is-bar .w-search-submit:disabled {
  opacity: 1;
}

/* Too narrow for the words and the order side by side: the order goes under them, across the bar. */
@container (width < 360px) {
  .w-search.is-bar .w-search-fields {
    flex-wrap: wrap;
    border-radius: var(--w-radius-lg);
  }

  .w-search.is-bar .w-search-box {
    flex-basis: calc(100% - 3rem);
  }

  .w-search.is-bar select {
    order: 1;
    flex: 1 0 100%;
    background-position: top center;
    background-size: 100% 1px;
  }
}
</style>
