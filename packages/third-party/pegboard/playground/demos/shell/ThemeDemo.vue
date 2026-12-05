<script setup lang="ts">
import { BaseButton, BaseDropdownMenu, EditorPill, ThemeButton, usePageScheme, useThemeMenu } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const scheme = usePageScheme()
const { current, items } = useThemeMenu()
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Ways to pick it">
      <SpecimenItem label="ThemeButton">
        <EditorPill><ThemeButton /></EditorPill>
      </SpecimenItem>
      <SpecimenItem label="useThemeMenu, in a menu">
        <EditorPill>
          <BaseDropdownMenu :items="[items]">
            <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
          </BaseDropdownMenu>
        </EditorPill>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>The editor is {{ current.label.toLowerCase() }}, and a widget following it draws {{ scheme }} too.</p>
</template>
