<script setup lang="ts">
import { Sparkline, type ChartColor, type SparklineVariant } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VISITS = [42, 48, 45, 51, 58, 54, 61, 66, 63, 71, 76, 82]
const VARIANTS: SparklineVariant[] = ['line', 'area']
const COLORS: ChartColor[] = [1, 2, 3, 4, 5, 6]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Variants">
      <SpecimenItem v-for="variant in VARIANTS" :key="variant" :label="variant">
        <Sparkline :values="VISITS" :variant="variant" class="sparkline-demo" />
      </SpecimenItem>
      <SpecimenItem label="area, with its last point">
        <Sparkline :values="VISITS" variant="area" dot class="sparkline-demo" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Colors">
      <SpecimenItem v-for="color in COLORS" :key="color" :label="`${color}`">
        <Sparkline :values="VISITS" :color="color" dot class="sparkline-demo-small" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Read out">
      <SpecimenItem label="Decorative (no label)">
        <Sparkline :values="[9, 7, 8, 5, 6, 3, 4]" class="sparkline-demo" />
      </SpecimenItem>
      <SpecimenItem label="Labelled: first to last">
        <Sparkline :values="[9, 7, 8, 5, 6, 3, 4]" label="Open issues this week" :color="2" dot class="sparkline-demo" />
      </SpecimenItem>
      <SpecimenItem label="One value">
        <Sparkline :values="[12]" dot class="sparkline-demo" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.sparkline-demo {
  --sparkline-width: 8rem;
  --sparkline-height: 2rem;
}
.sparkline-demo-small {
  --sparkline-width: 4.5rem;
  --sparkline-height: 1.5rem;
}
</style>
