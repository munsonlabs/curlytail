import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A block of code, read only, highlighted as the site was built (shiki’s HTML, light and dark at once), with a copy button and the file it’s from.',
  props: {
    code: 'The code, as it’s copied.',
    html: 'It highlighted: shiki’s `codeToHtml` with `themes: { light, dark }` and `defaultColor: false`. Without it, the code is drawn plain.',
    filename: 'The file it’s from, heading it.',
    language: 'Its language, as `data-language`.',
    ui: 'Classes for its parts: `root`, `head`, `copy`, `body`.',
  },
  cssVariables: {
    '--prose-code-background': 'Behind the code, `--editor-field`.',
    '--prose-code-radius': 'Its corners, `--editor-radius-card`.',
  },
  usage: `<script setup lang="ts">
import { ProseCode } from '@curlytail/pegboard'
</script>

<template>
  <ProseCode code="npm install vue" filename="Terminal" language="bash" />
</template>`,
}
