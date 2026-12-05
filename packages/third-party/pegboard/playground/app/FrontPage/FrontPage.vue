<script setup lang="ts">
import { BaseIcon } from '@munsonlabs/pegboard'
import { CATALOGUE, ENTRIES } from '../../lib/catalogue'
import { GUIDES } from '../../lib/guides'
import { hrefTo } from '../../lib/route'
import CodeExample from '../CodeExample/CodeExample.vue'
import ProseText from '../ProseText/ProseText.vue'
import PartCard from './PartCard.vue'

const INSTALL = 'npm install @munsonlabs/pegboard reka-ui @vueuse/core @munsonlabs/sigil'
const KINDS = CATALOGUE.map((group) => ({ ...group, items: ENTRIES.filter((each) => each.group === group.label) }))
// Start here, and the recipes after it.
const FIRST_STEPS = GUIDES.filter((each) => each.kind !== 'feature')
</script>

<template>
  <div class="front-page">
    <header class="front-page-intro">
      <p class="front-page-eyebrow">{{ ENTRIES.length }} parts in {{ CATALOGUE.length }} kinds</p>
      <h1 class="front-page-title">What an editor in Vue is made of</h1>
      <p class="front-page-lead">
        Pegboard is the parts every editor needs (buttons, menus, fields, panels, a canvas, docks), each with Reka UI’s keyboard and screen-reader
        behaviour, under one stylesheet and no CSS framework. Each is here live, with its props, its code and its reference.
      </p>
      <CodeExample :code="INSTALL" lang="shellscript" inline />
      <nav class="front-page-guides" aria-label="Guides">
        <a
          v-for="(guide, index) in FIRST_STEPS"
          :key="guide.id"
          :href="hrefTo(guide.id)"
          class="front-page-guide"
          :data-first="index === 0 || undefined"
        >
          <BaseIcon :name="guide.icon" class="front-page-guide-icon" />
          <span class="front-page-guide-name">{{ guide.name }}</span>
          <span class="front-page-guide-text"><ProseText :text="guide.description" /></span>
        </a>
      </nav>
    </header>

    <section v-for="group in KINDS" :key="group.label" class="front-page-kind" :aria-labelledby="`kind-${group.label}`">
      <header class="front-page-kind-head">
        <BaseIcon :name="group.icon" class="front-page-kind-icon" />
        <h2 :id="`kind-${group.label}`" class="front-page-kind-title">{{ group.label }}</h2>
        <span class="front-page-kind-count">{{ group.items.length }}</span>
        <p class="front-page-kind-summary">{{ group.summary }}</p>
      </header>
      <ul class="front-page-cards">
        <li v-for="item in group.items" :key="item.id"><PartCard :entry="item" /></li>
      </ul>
    </section>
  </div>
</template>

<style scoped src="./styles/FrontPage.css"></style>
