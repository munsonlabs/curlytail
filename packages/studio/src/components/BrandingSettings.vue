<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { BaseButton, BaseFormField, BaseInput, BaseTextarea, Card, ColourField, useAction, useNotify } from '@curlytail/pegboard'
import { AppMark } from '@curlytail/editor'
import CurlytailPaw from './CurlytailPaw.vue'
import { svgMark } from './svgMark'
import { type BrandingParts, useHost } from '@curlytail/editor/host'
import { type TypedBranding, accentHint, brandingFrom, brandingProblems, typedFrom } from './brandingForm'

const notify = useNotify()
const { branding, settings } = useHost()
const saved = computed(() => settings.part<BrandingParts>('branding'))

const typed = ref<TypedBranding>(typedFrom())
watch(saved, (kept) => (typed.value = typedFrom(kept)), { immediate: true, deep: true })
const problems = computed(() => brandingProblems(typed.value))
const changed = computed(() => JSON.stringify(typed.value) !== JSON.stringify(typedFrom(saved.value)))
const markOf = (key: 'logo' | 'paw', name: string) => {
  const svg = typed.value[key].trim() || branding.appBranding.value[key]
  return svg ? svgMark(svg, name) : undefined
}
const logo = computed(() => markOf('logo', 'LogoPreview'))
const paw = computed(() => markOf('paw', 'PawPreview'))

const save = useAction(async () => {
  try {
    await settings.savePart('branding', brandingFrom(typed.value))
    notify('Branding saved')
  } catch (error) {
    notify.failed(error, 'The branding wasn’t saved')
  }
})
</script>

<template>
  <Card
    title="Branding"
    description="What this studio calls itself and how it looks, for everyone using it. A part left empty is what the studio was built with, else its app’s, else Curlytail’s."
    icon="i-lucide-palette"
    variant="raised"
  >
    <form class="branding-form" @submit.prevent="save.run">
      <BaseFormField label="Name" description="In the header and the tab’s title." :error="problems.name">
        <BaseInput v-model="typed.name" :placeholder="branding.name.value" class="branding-field" />
      </BaseFormField>
      <BaseFormField label="Heading" description="The home page’s welcome. {greeting} is Morning, Afternoon or Evening." :error="problems.heading">
        <BaseInput v-model="typed.heading" placeholder="{greeting}" class="branding-field" />
      </BaseFormField>
      <BaseFormField label="Line" description="Under the heading." :error="problems.line">
        <BaseInput v-model="typed.line" placeholder="Pick up where you left off, or start a library." class="branding-field" />
      </BaseFormField>
      <BaseFormField
        label="Accent"
        description="The studio’s colour: what’s picked and in focus, light and dark alike."
        :error="problems.accent"
        :hint="accentHint(typed.accent)"
      >
        <ColourField v-model="typed.accent" label="Accent" placeholder="#244aee" />
      </BaseFormField>
      <div class="branding-marks">
        <BaseFormField
          label="Logo"
          description="An SVG: top left, and while the studio loads. Its currentColor is the text’s."
          :error="problems.logo"
        >
          <div class="branding-mark">
            <BaseTextarea v-model="typed.logo" :rows="4" placeholder="<svg viewBox=…>" class="branding-field" />
            <AppMark :mark="logo ?? undefined" class="branding-mark-preview" />
          </div>
        </BaseFormField>
        <BaseFormField label="Paw" description="An SVG: on a library’s overview, behind ask boxes. Curlytail’s if empty." :error="problems.paw">
          <div class="branding-mark">
            <BaseTextarea v-model="typed.paw" :rows="4" placeholder="<svg viewBox=…>" class="branding-field" />
            <component :is="paw ?? CurlytailPaw" class="branding-mark-preview" />
          </div>
        </BaseFormField>
      </div>
      <div class="branding-actions">
        <BaseButton
          label="Save"
          type="submit"
          size="sm"
          color="neutral"
          :loading="save.running"
          :disabled="!changed || Object.values(problems).some(Boolean)"
        />
      </div>
    </form>
  </Card>
</template>

<style scoped>
.branding-form {
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}
.branding-field {
  width: 100%;
}
.branding-marks {
  display: grid;
  gap: 0.875rem;
}
.branding-mark {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}
.branding-mark-preview {
  flex: none;
  width: 2rem;
  height: 2rem;
}
.branding-actions {
  display: flex;
  justify-content: flex-end;
}
@media (min-width: 40rem) {
  .branding-marks {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
