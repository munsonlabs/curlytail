<script setup lang="ts">
import { samples } from 'example-kit'
import WidgetPanel from '../desk/WidgetPanel.vue'

const today = samples.filter((story) => story.kind === 'news').slice(0, 5)
</script>

<template>
  <div class="desk">
    <aside class="desk-today">
      <h1 class="desk-title">On the desk</h1>
      <p class="desk-lead">Today’s stories, as the feed has them.</p>
      <ul class="desk-stories">
        <li v-for="story in today" :key="story.id" class="desk-story">
          <span class="desk-story-section">{{ story.section }}</span>
          {{ story.headline }}
        </li>
      </ul>
    </aside>
    <div class="desk-panel">
      <h2 class="desk-panel-title">Pull quote</h2>
      <p class="desk-panel-what">How the feed draws a quote. Change it, then Save: the next release takes it.</p>
      <WidgetPanel library="example" widget="pull-quote" class="desk-panel-body" />
    </div>
  </div>
</template>

<style scoped>
.desk {
  display: grid;
  grid-template-columns: minmax(14rem, 20rem) 1fr;
  gap: 20px;
  height: 100%;
  padding: 20px;
  box-sizing: border-box;
}
.desk-title {
  margin: 0 0 4px;
  font-size: 22px;
}
.desk-lead,
.desk-panel-what {
  margin: 0 0 16px;
  font-size: 14px;
  opacity: 0.7;
}
.desk-stories {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.desk-story {
  display: grid;
  gap: 2px;
  padding: 12px;
  border-radius: 10px;
  background: light-dark(#ffffff, #16233a);
  font-size: 14px;
}
.desk-story-section {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.6;
}
.desk-panel {
  display: grid;
  grid-template-rows: auto auto 1fr;
  min-height: 0;
}
.desk-panel-title {
  margin: 0 0 4px;
  font-size: 18px;
}
.desk-panel-body {
  min-height: 0;
  border-radius: 12px;
  background: light-dark(#ffffff, #16233a);
  box-shadow: 0 1px 3px #0000001f;
}
@media (max-width: 760px) {
  .desk {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(32rem, 1fr);
    height: auto;
  }
}
</style>
