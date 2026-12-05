<script setup lang="ts">
import { UserItem } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SIZES = ['sm', 'md', 'lg'] as const
const ACCOUNT = [[{ label: 'Profile', icon: 'i-lucide-user' }], [{ label: 'Sign out', icon: 'i-lucide-log-out' }]]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Sizes" :items="[...SIZES]">
      <template #item="{ item }">
        <UserItem :size="item" name="Ada Lovelace" description="ada@acme.test" class="user-demo" />
      </template>
    </SpecimenRow>
    <SpecimenRow label="Kinds">
      <SpecimenItem label="A picture"
        ><UserItem name="Grace Hopper" description="Admin" :avatar="{ src: '/pictures/portrait.svg' }" class="user-demo"
      /></SpecimenItem>
      <SpecimenItem label="A menu"><UserItem name="Ada Lovelace" description="ada@acme.test" :items="ACCOUNT" class="user-demo" /></SpecimenItem>
      <SpecimenItem label="Collapsed"><UserItem name="Ada Lovelace" :items="ACCOUNT" collapsed /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.user-demo {
  width: 13rem;
}
</style>
