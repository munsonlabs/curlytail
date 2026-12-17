<script setup lang="ts">
import { ref } from 'vue'
import type { TokenValues } from '@curlytail/core'
import { useStudio } from '@curlytail/editor'
import { BaseButton, BaseCaption, BaseInput } from '@curlytail/pegboard'
import type { FontUpload } from '@curlytail/sdk/client'
import type { AiCall } from '../../types/index'
import { SITE_TOKENS, siteAddress } from './siteTokens'

// Match a website, in the Theme tab: a site's colours, fonts and corners as the kit's tokens, onto whichever theme the
// tab is on (every widget's, or this one's), and the site's own font files kept with the library.
const props = defineProps<{ extractTheme: AiCall; keepFonts?: (fonts: FontUpload[]) => Promise<void> }>()
const studio = useStudio()

const typed = ref('')
const reading = ref(false)
const said = ref<{ ok: boolean; note: string }>()

function setLook(vars: TokenValues) {
  if (studio.themeScope === 'library') return studio.setVars({ ...studio.vars, ...vars })
  studio.apply((draft) => void (draft.vars = { ...draft.vars, ...vars }))
}

// The look is set whether or not its fonts can be kept.
async function fontsKept(fonts: FontUpload[]) {
  if (!fonts.length || !props.keepFonts) return ''
  try {
    await props.keepFonts(fonts)
    return fonts.length === 1 ? 'Copied its font file.' : `Copied its ${fonts.length} font files.`
  } catch (error) {
    return `Its fonts weren’t copied: ${(error as Error).message}`
  }
}

async function match() {
  if (!typed.value.trim() || reading.value) return
  reading.value = true
  said.value = undefined
  try {
    const request = { url: siteAddress(typed.value), tokens: SITE_TOKENS }
    const answer = (await props.extractTheme(request, { signal: AbortSignal.timeout(90_000) })) as {
      vars: TokenValues
      note?: string
      fonts?: FontUpload[]
    }
    setLook(answer.vars)
    const fonts = await fontsKept(answer.fonts ?? [])
    said.value = { ok: true, note: [answer.note || `Set ${Object.keys(answer.vars).length} tokens.`, fonts].filter(Boolean).join(' ') }
  } catch (error) {
    said.value = { ok: false, note: (error as Error).message }
  } finally {
    reading.value = false
  }
}
</script>

<template>
  <form class="match-site" @submit.prevent="match">
    <div class="match-site-row">
      <BaseInput
        v-model="typed"
        size="sm"
        class="match-site-input"
        placeholder="Match a website: example.com"
        aria-label="Website to match"
        :disabled="reading"
      />
      <BaseButton type="submit" label="Match" size="sm" icon="i-lucide-globe" :loading="reading" :disabled="!typed.trim()" />
    </div>
    <BaseCaption v-if="said" :text="said.note" role="status" :class="!said.ok && 'match-site-failed'" />
  </form>
</template>

<style scoped>
.match-site {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}
.match-site-row {
  display: flex;
  gap: 0.375rem;
}
.match-site-input {
  flex: 1;
}
.match-site-failed {
  color: var(--editor-error);
}
</style>
