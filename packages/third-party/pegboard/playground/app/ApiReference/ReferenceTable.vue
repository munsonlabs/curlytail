<script setup lang="ts">
import { BaseBadge } from '@munsonlabs/pegboard'
import ProseText from '../ProseText/ProseText.vue'
import type { ReferenceRow } from './scripts/referenceGroups'

defineProps<{ rows: ReferenceRow[]; label?: string; labelledBy?: string }>()
</script>

<template>
  <!-- A table to a screen reader; to the eye each row a block, its name and default above its type and what it is. -->
  <table class="reference-table" :aria-label="label" :aria-labelledby="labelledBy">
    <thead class="reference-table-head">
      <tr>
        <th scope="col">Name</th>
        <th scope="col">Type</th>
        <th scope="col">Default</th>
        <th scope="col">Description</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.name" class="reference-table-row">
        <th scope="row" class="reference-table-name">
          <code>{{ row.name }}</code>
          <span v-if="row.required" class="reference-table-required">required</span>
        </th>
        <td class="reference-table-type">
          <span v-if="row.options" class="reference-table-options">
            <code v-for="option in row.options" :key="option" class="reference-table-option">'{{ option }}'</code>
          </span>
          <code v-else-if="row.type">{{ row.type }}</code>
        </td>
        <td class="reference-table-default">
          <BaseBadge v-if="row.default" :label="row.default" size="sm" color="neutral" variant="subtle" class="reference-table-badge" />
        </td>
        <td class="reference-table-text"><ProseText v-if="row.text" :text="row.text" /></td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped src="./styles/ReferenceTable.css"></style>
