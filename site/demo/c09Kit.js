import { computed, defineComponent, h, ref } from 'vue'
import { coreAt } from '../solutions.js'
import { demoStories } from './demoKit.js'

/**
 * Chapter 9's kit, made with milestone 9's own `createKit`: four themes (light and dark, and a brand's pair), a token
 * of its own, `kicker-bg`, and a Kicker block that reads only tokens.
 */
const { createKit, darkTheme, defineSource, defineTheme, lightTheme } = coreAt(9)

const KICKER_STYLE = {
  padding: 'var(--w-space-1) var(--w-space-2)',
  borderRadius: 'var(--w-button-radius)',
  background: 'var(--w-kicker-bg)',
  color: 'var(--w-accent-contrast)',
  fontSize: 'var(--w-caption-size)',
  fontWeight: 'var(--w-weight-bold)',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
}

/** A section's name above a story: its colours are tokens, so every theme, and a widget's vars, can change them. */
const Kicker = defineComponent({
  name: 'C09Kicker',
  props: { label: { type: String, default: '' } },
  setup: (props) => () => (props.label ? h('span', { class: 'c09-kicker', style: KICKER_STYLE }, props.label) : null),
})

const saved = ref(false)

const storySource = defineSource({
  id: 'story',
  fields: {
    title: { type: 'string' },
    summary: { type: 'string' },
    section: { type: 'string' },
    ago: { type: 'string' },
    isSaved: { type: 'boolean' },
    save: { type: 'action' },
  },
  setup: ({ data }) => ({
    title: computed(() => data.value?.title),
    summary: computed(() => data.value?.summary),
    section: computed(() => data.value?.section),
    ago: computed(() => data.value?.ago),
    isSaved: saved,
    save: () => (saved.value = !saved.value),
  }),
})

const harbour = defineTheme({
  id: 'harbour',
  label: 'Harbour',
  dark: 'harbour-night',
  values: { surface: '#e8f1f2', accent: '#0f766e', 'kicker-bg': '#172a3a', 'card-radius': '4px', font: 'Georgia, serif' },
})

const harbourNight = defineTheme({
  id: 'harbour-night',
  label: 'Harbour night',
  values: {
    bg: '#0b1620',
    surface: '#13242f',
    text: '#e6f0f2',
    muted: '#8fa7b0',
    accent: '#5eead4',
    'accent-contrast': '#0b1620',
    'kicker-bg': '#5eead4',
    'card-radius': '4px',
    font: 'Georgia, serif',
  },
})

export const c09Kit = createKit({
  id: 'c09',
  sources: [storySource],
  blocks: [{ type: 'Kicker', props: { label: { type: 'string', default: '', accepts: ['string'] } }, component: Kicker }],
  themes: [lightTheme, darkTheme, harbour, harbourNight],
  tokens: [{ name: 'kicker-bg', default: 'var(--w-accent)', description: 'Behind a Kicker' }],
})

export const c09Story = (({ image: _image, ...story }) => story)(demoStories[1])

export const c09Card = {
  version: 2,
  id: 'story-card',
  vars: { 'card-padding': '14px' },
  root: {
    id: 'card',
    type: 'Card',
    children: [
      { id: 'section', type: 'Kicker', slot: 'header', bind: { label: 'story.section' } },
      { id: 'ago', type: 'Text', slot: 'header', props: { variant: 'caption' }, bind: { text: 'story.ago' } },
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', bind: { text: 'story.summary' } },
      { id: 'save', type: 'Button', slot: 'footer', props: { label: 'Save' }, bind: { active: 'story.isSaved' }, on: { click: 'story.save' } },
    ],
  },
}
