<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseFormField, BaseInput, useNotify } from '@munsonlabs/pegboard'

const name = ref('Ada')
const notify = useNotify()
</script>

<template>
  <form class="greeting" @submit.prevent="notify(`Hello, ${name}!`)">
    <BaseFormField label="Your name" description="Change it, then say hello.">
      <BaseInput v-model="name" />
    </BaseFormField>
    <BaseButton type="submit" label="Say hello" color="neutral" />
  </form>
</template>

<style scoped>
.greeting {
  display: grid;
  justify-items: start;
  gap: 1rem;
  width: 16rem;
}
</style>
