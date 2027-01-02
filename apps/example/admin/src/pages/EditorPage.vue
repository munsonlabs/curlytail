<script setup lang="ts">
import { samples } from 'example-kit'
import WidgetPanel from '../editor/WidgetPanel.vue'

const today = samples.filter((story) => story.kind === 'news').slice(0, 5)
</script>

<template>
  <div class="editor-page">
    <aside class="editor-page-today">
      <h1 class="editor-page-title">Today</h1>
      <p class="editor-page-lead">Today’s stories, as the feed has them.</p>
      <ul class="editor-page-stories">
        <li v-for="story in today" :key="story.id" class="editor-page-story">
          <span class="editor-page-story-section">{{ story.section }}</span>
          {{ story.headline }}
        </li>
      </ul>
    </aside>
    <div class="editor-page-panel">
      <h2 class="editor-page-panel-title">Pull quote</h2>
      <p class="editor-page-panel-what">How the app draws a quote. Change it, then Save: the next release takes it.</p>
      <WidgetPanel library="example" widget="pull-quote" class="editor-page-panel-body" />
    </div>
  </div>
</template>

<style scoped>
.editor-page {
  display: grid;
  grid-template-columns: minmax(14rem, 20rem) 1fr;
  gap: 20px;
  height: 100%;
  padding: 20px;
  box-sizing: border-box;
}
.editor-page-title {
  margin: 0 0 4px;
  font-size: 22px;
}
.editor-page-lead,
.editor-page-panel-what {
  margin: 0 0 16px;
  font-size: 14px;
  opacity: 0.7;
}
.editor-page-stories {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.editor-page-story {
  display: grid;
  gap: 2px;
  padding: 12px;
  border-radius: 10px;
  background: light-dark(#ffffff, #16233a);
  font-size: 14px;
}
.editor-page-story-section {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.6;
}
.editor-page-panel {
  display: grid;
  grid-template-rows: auto auto 1fr;
  min-height: 0;
}
.editor-page-panel-title {
  margin: 0 0 4px;
  font-size: 18px;
}
.editor-page-panel-body {
  min-height: 0;
  border-radius: 12px;
  background: light-dark(#ffffff, #16233a);
  box-shadow: 0 1px 3px #0000001f;
}
@media (max-width: 760px) {
  .editor-page {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(32rem, 1fr);
    height: auto;
  }
}
</style>
