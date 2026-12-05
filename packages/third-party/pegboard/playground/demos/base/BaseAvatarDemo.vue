<script setup lang="ts">
import { BaseAvatar, BaseAvatarGroup, type BaseSize } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']
const TEAM = [
  { src: '/pictures/portrait.svg', alt: 'Grace Hopper' },
  { alt: 'Ada Lovelace' },
  { alt: 'Alan Turing' },
  { alt: 'Katherine Johnson' },
  { alt: 'Edsger Dijkstra' },
  { alt: 'Barbara Liskov' },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Sizes" :items="SIZES">
      <template #item="{ item }"><BaseAvatar :size="item" alt="Ada Lovelace" /></template>
    </SpecimenRow>
    <SpecimenRow label="What it shows">
      <SpecimenItem label="A picture"><BaseAvatar src="/pictures/portrait.svg" alt="Grace Hopper" size="lg" /></SpecimenItem>
      <SpecimenItem label="Initials"><BaseAvatar alt="Ada Lovelace" size="lg" /></SpecimenItem>
      <SpecimenItem label="A picture that fails"><BaseAvatar src="/pictures/missing.png" alt="Alan Turing" size="lg" /></SpecimenItem>
      <SpecimenItem label="No name"><BaseAvatar size="lg" /></SpecimenItem>
      <SpecimenItem label="An icon"><BaseAvatar icon="i-lucide-building-2" alt="Acme" text="" size="lg" /></SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="A group, three at most">
      <SpecimenItem label="Six people"><BaseAvatarGroup :items="TEAM" :max="3" /></SpecimenItem>
      <SpecimenItem label="Small"><BaseAvatarGroup :items="TEAM" :max="4" size="sm" /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>
