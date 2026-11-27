<script setup>
import { computed } from 'vue'

/**
 * The files a chapter has you make, as a tree of your repo: each `{ path, change, note? }`, `change` 'new' (make it),
 * 'edit' (change it) or 'same' (there already, shown for where things go). Folders are worked out from the paths, so a
 * new folder shows as new too. `title` sits above it.
 */
const props = defineProps({
  files: { type: Array, required: true },
  title: { type: String, default: 'Files this chapter' },
})

/** The tree as rows: each folder once, before what's in it, then each file, all indented by depth. */
const rows = computed(() => {
  const rows = []
  const seen = new Map()
  for (const file of [...props.files].sort((a, b) => a.path.localeCompare(b.path))) {
    const parts = file.path.split('/')
    parts.slice(0, -1).forEach((name, depth) => {
      const folder = parts.slice(0, depth + 1).join('/')
      if (!seen.has(folder)) {
        seen.set(folder, rows.length)
        rows.push({ key: folder, name: `${name}/`, depth, folder: true, change: file.change === 'new' ? 'new' : 'same' })
      } else if (file.change !== 'new') rows[seen.get(folder)].change = 'same'
    })
    rows.push({ key: file.path, name: parts.at(-1), depth: parts.length - 1, change: file.change, note: file.note })
  }
  // A folder is new only when everything in it is.
  for (const row of rows.filter((each) => each.folder)) {
    const inside = props.files.filter((file) => file.path.startsWith(`${row.key}/`))
    row.change = inside.every((file) => file.change === 'new') ? 'new' : 'same'
  }
  return rows
})

const LABEL = { new: 'new', edit: 'edit' }
</script>

<template>
  <section class="tree">
    <header class="tree-head">
      <h3>{{ title }}</h3>
      <span class="tree-key"><i class="tree-swatch tree-swatch--new" /> make it <i class="tree-swatch tree-swatch--edit" /> change it</span>
    </header>
    <ul class="tree-list">
      <li v-for="row in rows" :key="row.key" class="tree-row" :class="`tree-row--${row.change}`" :style="{ paddingLeft: `${row.depth * 1.15 + 0.75}rem` }">
        <span class="tree-icon" aria-hidden="true">{{ row.folder ? '▸' : '·' }}</span>
        <span class="tree-name">{{ row.name }}</span>
        <span v-if="LABEL[row.change]" class="tree-badge">{{ LABEL[row.change] }}</span>
        <span v-if="row.note" class="tree-note">{{ row.note }}</span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.tree {
  margin: 1.5rem 0;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--code-bg);
  color: var(--code-text);
  overflow: hidden;
}
.tree-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.65rem 0.9rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
.tree-head h3 {
  font-size: 0.85rem;
  color: #c9ced8;
  font-weight: 600;
}
.tree-key {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.72rem;
  color: #8f96a3;
}
.tree-swatch {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  margin-left: 0.4rem;
}
.tree-swatch--new {
  background: #34d399;
}
.tree-swatch--edit {
  background: #f5c66b;
}
.tree-list {
  list-style: none;
  margin: 0;
  padding: 0.5rem 0;
  font-family: var(--mono);
  font-size: 0.83rem;
}
.tree-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding-top: 0.12rem;
  padding-bottom: 0.12rem;
  padding-right: 0.9rem;
  color: #7d8491;
}
.tree-row--new {
  color: #b8f5d6;
  background: rgba(52, 211, 153, 0.07);
}
.tree-row--edit {
  color: #f9e2b0;
  background: rgba(245, 198, 107, 0.07);
}
.tree-icon {
  width: 0.8rem;
  color: #4b5262;
}
.tree-badge {
  padding: 0 0.4rem;
  border-radius: 5px;
  font-size: 0.66rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  background: rgba(255, 255, 255, 0.08);
}
.tree-note {
  margin-left: auto;
  font-family: var(--font);
  font-size: 0.78rem;
  color: #8f96a3;
}
</style>
