<script setup lang="ts">
import { VisuallyHidden } from 'reka-ui'
import { useLabels } from '../../../composables/useLabels'
import { labelText, valueOf } from '../../../utils/chartData'
import type { ChartTableProps } from './scripts/ChartTable.types'

defineProps<ChartTableProps>()
const labels = useLabels()
</script>

<template>
  <VisuallyHidden as="div" data-slot="table">
    <table>
      <caption>
        {{
          caption
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col">{{ labels.chartCategory }}</th>
          <th v-for="entry in series" :key="entry.key" scope="col">{{ entry.label || labels.chartValue }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in items" :key="index">
          <th scope="row">{{ labelText(item.label, formatLabel) }}</th>
          <td v-for="entry in series" :key="entry.key">{{ valueOf(item, entry.key) === null ? '' : format(valueOf(item, entry.key)!) }}</td>
        </tr>
      </tbody>
    </table>
  </VisuallyHidden>
</template>
