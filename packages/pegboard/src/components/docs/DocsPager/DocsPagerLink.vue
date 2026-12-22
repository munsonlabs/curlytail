<script setup lang="ts">
import BaseVisuallyHidden from '../../base/BaseVisuallyHidden/BaseVisuallyHidden.vue'
import Card from '../../data/Card/Card.vue'
import { useRouteLink } from '../../../composables/useRouteLink'
import type { DocsLink } from '../../../types/docsSite'

const props = defineProps<{ page: DocsLink; said: string; icon: string }>()
const link = useRouteLink(() => props.page.to, undefined)
</script>

<template>
  <a :href="link.href.value" class="docs-pager-link" @click="link.navigate">
    <BaseVisuallyHidden>{{ said }}: </BaseVisuallyHidden>
    <Card :icon="icon" :title="page.title" :description="page.description ?? said" class="docs-pager-card" />
  </a>
</template>

<style scoped src="./styles/DocsPagerLink.css"></style>
