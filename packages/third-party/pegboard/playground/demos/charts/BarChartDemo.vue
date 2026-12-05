<script setup lang="ts">
import { BarChart, type ChartItem, type ChartSeries } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VISITS: ChartItem[] = [
  { label: 'Mon', value: 1240 },
  { label: 'Tue', value: 1580 },
  { label: 'Wed', value: 1720 },
  { label: 'Thu', value: 1390 },
  { label: 'Fri', value: 1960 },
  { label: 'Sat', value: 860 },
  { label: 'Sun', value: 720 },
]
const CHANNELS: ChartSeries[] = [
  { key: 'search', label: 'Search' },
  { key: 'social', label: 'Social' },
  { key: 'email', label: 'Email' },
]
const BY_QUARTER: ChartItem[] = [
  { label: 'Q1', search: 420, social: 260, email: 140 },
  { label: 'Q2', search: 480, social: 310, email: 180 },
  { label: 'Q3', search: 510, social: 290, email: 220 },
  { label: 'Q4', search: 590, social: 350, email: 260 },
]
const PAGES: ChartItem[] = [
  { label: 'Front page', value: 8420 },
  { label: 'Spring menu', value: 5130 },
  { label: 'Opening hours', value: 3970 },
  { label: 'Find us', value: 2210 },
  { label: 'Gift cards', value: 940 },
]
const CHANGE: ChartItem[] = [
  { label: 'Jan', value: 12 },
  { label: 'Feb', value: -8 },
  { label: 'Mar', value: 5 },
  { label: 'Apr', value: -14 },
  { label: 'May', value: 18 },
]
const percent = (value: number) => `${value > 0 ? '+' : ''}${value}%`
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="One series">
      <SpecimenItem label="Vertical">
        <BarChart label="Visits by day" :items="VISITS" class="bar-chart-demo" />
      </SpecimenItem>
      <SpecimenItem label="Horizontal">
        <BarChart label="Views by page" :items="PAGES" orientation="horizontal" class="bar-chart-demo" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Tones">
      <SpecimenItem label="Soft: the largest solid, the rest a tint with a solid end">
        <BarChart label="Visits by day, soft" :items="VISITS" tone="soft" class="bar-chart-demo" />
      </SpecimenItem>
      <SpecimenItem label="Soft, a category highlighted">
        <BarChart label="Views by page, soft" :items="PAGES" orientation="horizontal" tone="soft" :highlight="2" class="bar-chart-demo" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Several series">
      <SpecimenItem label="Grouped">
        <BarChart label="Visitors by channel" :items="BY_QUARTER" :series="CHANNELS" class="bar-chart-demo" />
      </SpecimenItem>
      <SpecimenItem label="Stacked">
        <BarChart label="Visitors by channel" :items="BY_QUARTER" :series="CHANNELS" layout="stacked" class="bar-chart-demo" />
      </SpecimenItem>
      <SpecimenItem label="Stacked, horizontal">
        <BarChart
          label="Visitors by channel"
          :items="BY_QUARTER"
          :series="CHANNELS"
          layout="stacked"
          orientation="horizontal"
          class="bar-chart-demo"
        />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Values">
      <SpecimenItem label="Below zero, formatted">
        <BarChart label="Change on the month before" :items="CHANGE" :format="percent" class="bar-chart-demo" />
      </SpecimenItem>
      <SpecimenItem label="Without gridlines">
        <BarChart label="Visits by day" :items="VISITS" :gridlines="false" class="bar-chart-demo" />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="States">
      <SpecimenItem label="Loading">
        <BarChart label="Visits by day" loading class="bar-chart-demo" />
      </SpecimenItem>
      <SpecimenItem label="Empty">
        <BarChart label="Visits by day" :items="[]" empty="No visits in this range." class="bar-chart-demo" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.bar-chart-demo {
  --bar-chart-height: 13rem;
  width: min(24rem, 80vw);
}
</style>
