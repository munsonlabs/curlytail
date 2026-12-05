<script setup lang="ts">
import { BaseButton, BaseSeparator, EditorBrand, EditorPill } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Marks">
      <SpecimenItem label="Its own mark">
        <EditorBrand name="Inkwell">
          <template #mark>
            <svg viewBox="0 0 16 16">
              <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2" />
              <circle cx="8" cy="8" r="2.5" fill="var(--editor-primary)" />
            </svg>
          </template>
        </EditorBrand>
      </SpecimenItem>
      <SpecimenItem label="An icon">
        <EditorBrand name="Inkwell" icon="i-lucide-sparkles" />
      </SpecimenItem>
      <SpecimenItem label="Its name hidden">
        <EditorBrand name="Inkwell" icon="i-lucide-sparkles" hide-name />
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="In a top bar">
      <SpecimenItem label="A link home">
        <EditorPill>
          <EditorBrand name="Inkwell" icon="i-lucide-sparkles" href="#/editor-brand" />
          <BaseSeparator orientation="vertical" />
          <BaseButton icon="i-lucide-undo-2" color="neutral" variant="ghost" aria-label="Undo" />
          <BaseButton icon="i-lucide-redo-2" color="neutral" variant="ghost" aria-label="Redo" />
        </EditorPill>
      </SpecimenItem>
      <SpecimenItem label="The page’s heading">
        <EditorPill>
          <EditorBrand as="h2" name="Inkwell" icon="i-lucide-sparkles" />
          <BaseButton label="Publish" color="neutral" />
        </EditorPill>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>
