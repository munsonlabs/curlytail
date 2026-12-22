<script setup lang="ts">
import { BaseButton } from '@curlytail/pegboard'
import SiteMark from './SiteMark.vue'
</script>

<template>
  <BaseButton to="/" color="neutral" variant="ghost" class="site-logo">
    <SiteMark class="site-logo-mark" />
    <span class="site-logo-name">Curlytail</span>
  </BaseButton>
</template>

<style scoped>
.site-logo {
  gap: 0.375rem;
}

.site-logo-mark {
  height: 1.125rem;
}

.site-logo-name {
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--editor-text);
}
</style>
