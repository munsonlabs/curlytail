import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A request to the AI: what's typed, sent with its button or ⌘↵ (`send`, with the text trimmed), or stopped while it runs (`stop`). As a `card`, it stands on a page in the AI's edge, brighter while it's focused; `inline`, it sits in a surface of its own, its field in an `AiRing`. Slots: `#head` over it, `#lead` in place of its icon, `#before` the field (an attached image, say), `#below` it, `#foot` beside the button, and `#after` it all.",
  props: {
    variant: "How it's drawn: `card`, on a page, or `inline`, inside a surface (a floating prompt, say).",
    placeholder: "What the field says while it's empty: the `promptFieldPlaceholder` label unless said.",
    label: "The field's name, for a screen reader: the `promptFieldLabel` label unless said.",
    action: 'What the send button says: the `promptFieldSend` label unless said.',
    icon: 'Its icon, before the field; none when empty. The `#lead` slot replaces it.',
    single: 'One line, a text input, rather than a field that grows (Enter sends it too).',
    running: "Running: the button is Stop, and nothing more is sent until it's done.",
    disabled: "Nothing can be sent (there's nowhere to send it yet); the field can still be typed in.",
    locked: "The field can't be typed in, while what was sent runs, say.",
    keep: "Keeps what's typed once it's sent, for the parent to clear (or give back, if it didn't go).",
    takesImages:
      'Images pasted (⌘V) or dropped on it are emitted as `images`, not pasted as text, its edge dashed while one is dragged over it. Not while `locked` or `running`.',
    autofocus: "Focused when it's drawn.",
    loading:
      'Standing in while what asks is still loading: its own card, as tall as it will be (its lines, its foot, its button), a bar where each goes and nothing to type in, busy to a screen reader. `variant` and `single` shape it as they will the field.',
    ui: 'Classes for its parts: `root` the form, `edge` around the field (an `AiRing` inline), `row` the field and its icon, `icon`, `input` the field, `foot` under it, `footStart` its `#foot`, `send` and `stop` its buttons.',
  },
  cssVariables: {
    '--prompt-field-edge': 'A card’s edge, brighter while it’s focused.',
    '--prompt-field-font-size': 'What’s typed’s size.',
  },
  models: {
    modelValue: "What's typed.",
  },
  events: {
    send: "What's typed, trimmed, sent with the button or ⌘↵.",
    stop: 'Stop, pressed while it runs.',
    keydown: 'Each key, heard before the field sends: one the parent handles (`preventDefault`) isn’t sent.',
    images: 'The image files pasted or dropped on it, with `takesImages`.',
  },
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { PromptField } from '@curlytail/pegboard'

const prompt = ref('')
const running = ref(false)
const send = (text: string) => {
  running.value = true
  console.log('Asking', text)
}
</script>

<template>
  <PromptField v-model="prompt" label="What to make" placeholder="Describe a widget" :running="running" @send="send" @stop="running = false" />
</template>`,
}
