import { isStyleValue } from '../definitions/styles'
import type { Kit, Token, TokenValues } from '../types'

const varOf = (name: string): string => `var(--w-${name})`

const token = (name: string, value: string, description?: string): Token =>
  description ? { name, default: value, description } : { name, default: value }

// styles.css declares each of these defaults again, for CSS, which reads no script; a test keeps the two the same.
export const builtinTokens: readonly Token[] = [
  token('bg', 'transparent', 'Behind the whole widget'),
  token('surface', '#f4f4f5', 'Raised areas: cards, boxes, image placeholders'),
  token('text', '#18181b'),
  token('muted', '#71717a', 'Captions, secondary details'),
  token('accent', '#c2410c', 'Buttons and links'),
  token('accent-contrast', '#ffffff', 'Text on the accent color'),
  token('border', '#e4e4e7', 'Dividers and outlines'),
  token('alert', '#dc2626', 'Warnings: breaking, low stock'),
  token('alert-contrast', '#ffffff', 'Text on the alert color'),
  token('success', '#16a34a'),
  token('rating', '#f59e0b', 'A rating’s stars'),

  token('font', 'system-ui, sans-serif'),
  token('font-heading', 'inherit'),
  token('text-xs', '0.72rem'),
  token('text-sm', '0.82rem'),
  token('text-md', '0.95rem'),
  token('text-lg', '1.05rem'),
  token('text-xl', '1.35rem'),
  token('text-2xl', '1.75rem'),
  token('weight-medium', '600'),
  token('weight-bold', '700'),

  token('space-0', '0px'),
  token('space-1', '4px'),
  token('space-2', '8px'),
  token('space-3', '12px'),
  token('space-4', '16px'),
  token('space-5', '20px'),
  token('space-6', '24px'),
  token('space-7', '32px'),
  token('space-8', '48px'),

  token('radius-none', '0px'),
  token('radius-sm', '6px'),
  token('radius-md', '12px'),
  token('radius-lg', '18px'),
  token('radius-full', '999px'),
  token('shadow-none', 'none'),
  token('shadow-sm', '0 1px 2px rgb(0 0 0 / 0.08), 0 1px 3px rgb(0 0 0 / 0.06)'),
  token('shadow-md', '0 4px 12px rgb(0 0 0 / 0.1), 0 2px 4px rgb(0 0 0 / 0.06)'),

  token('gap', varOf('space-2'), 'Between a Stack’s, a Box’s, a Card’s or a Repeat’s children'),
  token('padding', varOf('space-0'), 'Inside the whole widget'),
  token('radius', varOf('radius-none'), 'The whole widget’s corners'),
  token('shadow', varOf('shadow-none'), 'Under the whole widget'),
  token('title-size', varOf('text-xl')),
  token('title-weight', varOf('weight-bold')),
  token('title-font', varOf('font-heading')),
  token('title-line-height', '1.2'),
  token('subtitle-size', varOf('text-lg')),
  token('subtitle-weight', varOf('weight-medium')),
  token('body-size', varOf('text-md')),
  token('body-line-height', '1.45'),
  token('caption-size', varOf('text-sm')),
  token('link', varOf('accent')),
  token('image-radius', varOf('radius')),
  token('image-bg', varOf('surface')),
  token('skeleton', `color-mix(in srgb, ${varOf('text')} 10%, transparent)`, 'What waits for an answer, in its own shape'),
  token('arrive-duration', '160ms', 'How long what an answer fills takes to ease in: 0s for none'),
  token('button-radius', varOf('radius-full')),
  token('button-padding', `${varOf('space-1')} ${varOf('space-3')}`),
  token('button-icon-size', '1.15em', 'A button’s icon, against its words: 1em is as tall as them'),
  token('button-icon-gap', varOf('space-1'), 'Between a button’s icon and its words'),
  token('card-bg', varOf('surface')),
  token('card-padding', varOf('space-3')),
  token('card-radius', varOf('radius-md')),
  token('card-shadow', varOf('shadow-sm')),
  token('card-border', 'none', 'A border shorthand, like 1px solid var(--w-border)'),
  token('card-footer-border', 'none', 'The line above a card’s footer, like 1px solid var(--w-border)'),
  token('box-bg', varOf('surface')),
  token('box-padding', varOf('space-3')),
  token('box-radius', varOf('radius-md')),
  token('box-shadow', varOf('shadow-none')),
  token('box-border', 'none', 'A border shorthand, like 1px solid var(--w-border)'),
  token('avatar-sm', '24px'),
  token('avatar-md', '36px'),
  token('avatar-lg', '48px'),
  token('badge-padding', `2px ${varOf('space-2')}`),
  token('badge-radius', varOf('radius-full')),
  token('progress-height', '6px'),
  token('carousel-item-width', '80%', 'A slide’s width: under 100% and the next one peeks in'),
  token('carousel-gap', varOf('gap')),
  token('carousel-inset', '0px', 'How far in from its edges a carousel starts and stops'),
  token('carousel-arrow-size', '2rem'),
  token('carousel-controls-height', '2.5rem', 'The bar under a carousel, for its dots and arrows'),
  token('carousel-controls-bg', 'transparent'),
  token('carousel-dot-size', '8px'),
  token('carousel-dot-gap', '6px'),
  token('carousel-dot', `color-mix(in srgb, ${varOf('muted')} 25%, transparent)`),
  token('carousel-dot-current', varOf('muted')),
]

export const kitTokens = (kit: Kit): Token[] => [...builtinTokens, ...kit.tokens]

export const kitTokenDefaults = (kit: Kit): TokenValues => Object.fromEntries(kit.tokens.map((kept) => [kept.name, kept.default]))

export const tokenVar = (name: string): string => (name.startsWith('--') ? name : `--w-${name}`)

export const tokenVars = (values: TokenValues | undefined): TokenValues =>
  Object.fromEntries(Object.entries(values ?? {}).map(([name, value]) => [tokenVar(name), value]))

// Vars from a widget, a variant, a component or a library, as custom properties, without one that would load something.
export const widgetVars = (values: TokenValues | undefined): TokenValues =>
  tokenVars(Object.fromEntries(Object.entries(values ?? {}).filter(([, value]) => isStyleValue(value))))
