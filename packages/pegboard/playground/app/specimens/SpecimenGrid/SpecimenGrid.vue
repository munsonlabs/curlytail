<script setup lang="ts" generic="Row extends string, Column extends string">
/** A part drawn once for each row and column (a variant down, a colour across), each axis named at its edge. */
const props = withDefaults(
  defineProps<{
    label: string
    rows: Row[]
    columns: Column[]
    /** What each row and column is called, when its value isn't the name to show (`solid` as `Solid`). */
    rowName?: (row: Row) => string
    columnName?: (column: Column) => string
  }>(),
  { rowName: undefined, columnName: undefined },
)
defineSlots<{ default(props: { row: Row; column: Column }): unknown }>()

const nameOfRow = (row: Row) => props.rowName?.(row) ?? row
const nameOfColumn = (column: Column) => props.columnName?.(column) ?? column
</script>

<template>
  <figure class="specimen-grid">
    <figcaption class="editor-label">{{ label }}</figcaption>
    <table class="specimen-grid-table">
      <thead>
        <tr>
          <td />
          <th v-for="column in columns" :key="column" scope="col" class="specimen-grid-name">{{ nameOfColumn(column) }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row">
          <th scope="row" class="specimen-grid-name specimen-grid-row-name">{{ nameOfRow(row) }}</th>
          <td v-for="column in columns" :key="column" class="specimen-grid-cell">
            <slot :row="row" :column="column" />
          </td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>

<style scoped src="./styles/SpecimenGrid.css"></style>
