<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseInput, Card, DescriptionList, type CardIconColour, type CardProps } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const VARIANTS: NonNullable<CardProps['variant']>[] = ['outline', 'subtle', 'raised', 'plain']
const ICON_COLOURS: CardIconColour[] = ['neutral', 'primary', 'ai', 'success', 'warning', 'error']
const OPTIONS = [
  { id: 'compact', title: 'Compact', description: 'One line a story' },
  { id: 'cards', title: 'Cards', description: 'A picture over each' },
  { id: 'hero', title: 'Hero', description: 'The first story large' },
]
const picked = ref('cards')
const DETAILS = [
  { label: 'Owner', value: 'Newsroom' },
  { label: 'Readers', value: '12,480' },
  { label: 'Updated', value: '4 Dec, 09:12' },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Variants" :items="VARIANTS">
      <template #item="{ item }">
        <Card :variant="item" title="Readers" description="The last seven days" class="card-demo">
          <p class="card-demo-number">12,480</p>
        </Card>
      </template>
    </SpecimenRow>

    <SpecimenRow label="Icon colours" :items="ICON_COLOURS">
      <template #item="{ item }">
        <Card :color="item" icon="i-lucide-sparkles" title="Assistant" description="Writes a first draft" variant="raised" class="card-demo" />
      </template>
    </SpecimenRow>

    <SpecimenRow label="With an icon">
      <SpecimenItem label="A settings card">
        <Card
          icon="i-lucide-sliders-horizontal"
          title="Publication"
          description="Its name and where readers find it, for everyone who edits it."
          variant="raised"
          class="card-demo-wide"
        >
          <BaseInput model-value="The Harbour Times" aria-label="Name" class="card-demo-input" />
        </Card>
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Selected">
      <SpecimenItem v-for="option in OPTIONS" :key="option.id" :label="option.id === picked ? 'Selected' : 'Not selected'">
        <Card :title="option.title" :description="option.description" :selected="option.id === picked" class="card-demo">
          <BaseButton
            :label="option.id === picked ? 'Chosen' : 'Choose'"
            :disabled="option.id === picked"
            color="neutral"
            variant="soft"
            size="xs"
            @click="picked = option.id"
          />
        </Card>
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Parts">
      <SpecimenItem label="Title only">
        <Card title="Top stories" class="card-demo"><p>Harbour reopens after storm</p></Card>
      </SpecimenItem>
      <SpecimenItem label="Actions and a footer">
        <Card title="Publication" description="What readers see" class="card-demo">
          <template #actions>
            <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" size="xs" aria-label="More about the publication" />
          </template>
          <DescriptionList :items="DETAILS" />
          <template #footer>
            <span>Synced a minute ago</span>
            <BaseButton label="Open" trailing-icon="i-lucide-arrow-right" color="neutral" variant="link" size="xs" class="card-demo-link" />
          </template>
        </Card>
      </SpecimenItem>
      <SpecimenItem label="Body only">
        <Card class="card-demo"><p>A card with nothing but its body.</p></Card>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.card-demo {
  width: 16rem;
}
.card-demo-wide {
  width: 26rem;
  max-width: 100%;
}
.card-demo-input {
  width: 100%;
}
.card-demo-number {
  font-size: 1.5rem;
  font-weight: 600;
}
.card-demo-link {
  margin-inline-start: auto;
}
</style>
