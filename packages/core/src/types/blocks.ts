import type { Component } from 'vue'
import type { ComponentPropType, TreeNode } from './widget'
import type { FieldType, Scheme, Token } from './kit'

export interface PropSpec {
  type: ComponentPropType
  default: unknown
  options?: readonly string[]
  accepts?: readonly FieldType[]
  // An icon's name, which a checker can hold to the set the kit draws from; or the set an icon's drawn from, by its id.
  format?: 'icon' | 'icon-set'
  renamedFrom?: string
  required?: boolean
}

export interface BlockSpec {
  type: string
  label?: string
  // What it is, in a sentence an editor shows beside its label.
  description?: string
  icon?: string
  group?: string
  container?: boolean
  clickable?: boolean
  // A control of its own, a button or a link, which the keyboard reaches already: any other block tapped is made one.
  control?: boolean
  repeats?: boolean
  slots?: Record<string, SlotRule>
  props: Record<string, PropSpec>
  events?: Record<string, BlockEvent>
  handle?: boolean
  tokens?: readonly Token[]
  retired?: boolean | string
  inspector?: BlockInspector
}

// The styles Simple mode can offer a block: text colour, fill, text size, weight, corners, shadow, and the spacing box.
export type SimpleStyle = 'color' | 'background' | 'font-size' | 'font-weight' | 'border-radius' | 'box-shadow' | 'spacing'

// How an editor offers the block: in Simple mode, only these props and these styles (each left out, its own choice).
export interface BlockInspector {
  simple?: { props?: readonly string[]; style?: readonly SimpleStyle[] }
}

export interface IframeBlockOptions {
  heightEvent?: string
}

export interface HtmlBlockOptions {
  allowScripts?: boolean
  loadScript?: (src: string) => Promise<unknown> | void
}

export type EmbedTweet = (element: HTMLElement, tweet: { id: string; theme: Scheme }) => (() => void) | void

export interface TweetBlockOptions {
  embed?: EmbedTweet
}

export interface SearchQuery {
  query: string
  sort?: string
}

export interface RetiredUse {
  id: string
  name: string
  nodeId: string
  type: string
  block: string
  replacement?: string
}

export interface BlockEvent {
  description?: string
}

export interface Handle {
  get(path: string): unknown
  subscribe(path: string, listener: (value: unknown) => void): () => void
  do(action: string, value?: unknown): void
}

export interface SlotRule {
  accepts?: readonly string[]
  max?: number
}

export interface RegionOptions extends SlotRule {
  type?: string
}

export interface RepeatPosition {
  index: number
  number: number
  first: boolean
  last: boolean
  count: number
}

export interface Block extends BlockSpec {
  component: Component
}

export interface Placeholder {
  node: TreeNode
  block: Block
  empty?: string
  error?: unknown
}
