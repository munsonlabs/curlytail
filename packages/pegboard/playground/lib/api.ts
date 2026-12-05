/**
 * Pegboard's reference, read from its own source, so it says what the code says: a component's props, v-models, events
 * and slots, with what its `docs` export says of each; a function's signature and the comment above it.
 */
import type { ComponentDocs, ScriptDocs } from '../../src/types/docs'

export interface PropReference {
  name: string
  type: string
  default: string
  required: boolean
  options?: string[]
  text: string
}

export interface ModelReference {
  name: string
  type: string
  text: string
}

export interface TagReference {
  name: string
  /** An event's arguments, as its type says them: `[value: string]`. */
  type?: string
  text: string
}

export interface ComponentReference {
  kind: 'component'
  name: string
  file: string
  text: string
  props: PropReference[]
  models: ModelReference[]
  events: TagReference[]
  slots: TagReference[]
  cssVariables: TagReference[]
  /** What it gives a template ref, from its `defineExpose`. */
  exposed: TagReference[]
}

export interface ParamReference {
  name: string
  type?: string
  text: string
}

export interface FunctionReference {
  kind: 'function'
  name: string
  file: string
  signature: string
  text: string
  params: ParamReference[]
}

export type Reference = ComponentReference | FunctionReference

interface Member {
  name: string
  optional: boolean
  type: string
  comment: string
}

const COMPONENTS: Record<string, string> = import.meta.glob('../../src/**/*.vue', { query: '?raw', import: 'default', eager: true })
const SCRIPTS: Record<string, string> = import.meta.glob(
  ['../../src/**/*.ts', '!../../src/types/**', '!../../src/**/*.docs.ts', '!../../src/**/*.types.ts'],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
)
// The shared types, and each part's own beside it.
const TYPES: Record<string, string> = import.meta.glob(['../../src/types/*.ts', '../../src/**/*.types.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
})
const partOf = (path: string) => path.split('/').at(-1)!.split('.')[0]
// Each part's `docs`, from the `<Part>.docs.ts` beside it, by the part's name.
const PART_DOCS: Record<string, ComponentDocs> = import.meta.glob('../../src/**/*.docs.ts', { import: 'docs', eager: true })
const COMPONENT_DOCS: Record<string, ComponentDocs> = Object.fromEntries(Object.entries(PART_DOCS).map(([path, docs]) => [partOf(path), docs]))
// Each script's `docs`, by the name of the function it's about.
const SCRIPT_MODULES: Record<string, { docs?: ScriptDocs }> = import.meta.glob(
  ['../../src/**/*.ts', '!../../src/types/**', '!../../src/**/*.docs.ts', '!../../src/**/*.types.ts'],
  { eager: true },
)

const OPENERS: Record<string, string> = { '(': ')', '{': '}', '[': ']', '<': '>' }
const CLOSERS = new Set(Object.values(OPENERS))

const fileOf = (path: string) =>
  path
    .split('/')
    .at(-1)!
    .replace(/\.vue$/, '')
const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

/** The index of the bracket that closes the one at `start`, past strings and nested brackets (an arrow's `>` isn't one). */
function closing(source: string, start: number): number {
  const expected: string[] = []
  for (let index = start; index < source.length; index++) {
    const char = source[index]
    if (char === "'" || char === '"' || char === '`') {
      index = source.indexOf(char, index + 1)
      if (index < 0) return source.length
      continue
    }
    if (char === '>' && source[index - 1] === '=') continue
    if (OPENERS[char]) expected.push(OPENERS[char])
    else if (CLOSERS.has(char) && char === expected.at(-1)) {
      expected.pop()
      if (!expected.length) return index
    }
  }
  return source.length
}

function inside(source: string, start: number): string {
  return source.slice(start + 1, closing(source, start))
}

/** A list's items (a type's members, an object's entries, a function's parameters), each with the comment above it. */
function items(body: string): { text: string; comment: string }[] {
  const found: { text: string; comment: string }[] = []
  let comment = ''
  let start = 0
  const push = (end: number) => {
    const text = body.slice(start, end).trim()
    if (text) found.push({ text, comment })
    if (text) comment = ''
    start = end + 1
  }
  for (let index = 0; index < body.length; index++) {
    const char = body[index]
    if (body.startsWith('/*', index)) {
      const end = body.indexOf('*/', index) + 2
      comment = body.slice(index, end)
      index = end - 1
      start = end
    } else if (body.startsWith('//', index)) {
      index = body.indexOf('\n', index)
      if (index < 0) index = body.length
      start = index + 1
    } else if (OPENERS[char] || char === "'" || char === '"' || char === '`') {
      index = char in OPENERS ? closing(body, index) : body.indexOf(char, index + 1)
    } else if (char === ',' || char === ';' || char === '\n') {
      push(index)
    }
  }
  push(body.length)
  return found
}

/** A type's members, as written in an interface or an object type: `name?: type`. */
function membersOf(body: string): Member[] {
  return items(body).flatMap(({ text, comment }) => {
    const [, name, optional, type] = /^(?:readonly\s+)?['"]?([\w:-]+)['"]?(\?)?\s*:\s*([\s\S]+)$/.exec(text) ?? []
    return name ? [{ name, optional: !!optional, type: oneLine(type), comment }] : []
  })
}

/** Where type `name` is declared: in `source` (a component's own) or in `src/types/`. */
function declarationOf(name: string, source = ''): { source: string; at: number; kind: 'interface' | 'type' } | undefined {
  const pattern = new RegExp(`^(?:export )?(interface|type) ${name}\\b`, 'm')
  for (const each of [source, ...Object.values(TYPES)]) {
    const match = pattern.exec(each)
    if (match) return { source: each, at: match.index + match[0].length, kind: match[1] as 'interface' | 'type' }
  }
  return undefined
}

/** The members of type `type`: an object type written out (`{ … }`), or an interface's or alias's by its name. */
function membersOfType(type: string, source = ''): Member[] {
  const written = type.trim()
  if (written.startsWith('{')) return membersOf(inside(written, 0))
  // A generic type's own name: `LayerTreeProps` for `LayerTreeProps<Node>`.
  const declared = declarationOf(written.replace(/<[\s\S]*>$/, ''), source)
  if (!declared) return []
  const opening = declared.source.indexOf('{', declared.at)
  const heading = declared.source.slice(declared.at, opening)
  const inherited =
    /extends ([^{]+)/
      .exec(heading)?.[1]
      .split(',')
      .flatMap((parent) => membersOfType(parent, source)) ?? []
  return [...inherited, ...membersOf(inside(declared.source, opening))]
}

/** A type's text, an alias followed to what it stands for (`DockSideName` to `'start' | 'end'`). */
function aliased(type: string, source = ''): string {
  if (!/^\w+$/.test(type)) return type
  const declared = declarationOf(type, source)
  if (declared?.kind !== 'type') return type
  const rest = declared.source.slice(declared.at).replace(/^\s*=\s*/, '')
  return oneLine(rest.slice(0, rest.search(/\n(?!\s*\|)/)))
}

/** The values a string type allows, when it's a union of them (`'x' | 'y'`); nothing otherwise. */
function allowedBy(type: string, source = ''): string[] | undefined {
  const parts = aliased(type, source)
    .split('|')
    .map((part) => part.trim())
  return parts.length > 1 && parts.every((part) => /^'[^']*'$/.test(part)) ? parts.map((part) => part.slice(1, -1)) : undefined
}

/** The text of a `/** … *\/` comment, as sentences: its stars and its `@` tags gone, and the `@param`s apart. */
function readComment(comment = '') {
  const lines = comment
    .replace(/^\/\*\*|\*\/$/g, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\* ?/, '').trimEnd())
  const params = lines
    .filter((line) => line.startsWith('@param'))
    .map((line) => {
      const [, name, rest] = /^@param\s+(?:\{.+\}\s+)?\[?([\w.]+)[^\]\s]*\]?\s*(.*)$/.exec(line) ?? []
      return { name, text: rest }
    })
  const text = oneLine(lines.filter((line) => !line.startsWith('@')).join(' '))
  return { text, params }
}

/** The type argument of the first `macro<…>` call in `script`, and where the call's arguments start. */
function typeArgument(script: string, macro: string): { type: string; after: number } | undefined {
  const at = script.indexOf(`${macro}<`)
  if (at < 0) return undefined
  const open = at + macro.length
  const close = closing(script, open)
  return { type: script.slice(open + 1, close).trim(), after: close + 1 }
}

/** The defaults `withDefaults` gives the props, each as written: `'Save'`, `4000`, `[]` for `() => []` (a function prop's default is the function). */
function defaultsOf(script: string): Record<string, string> {
  const props = typeArgument(script, 'withDefaults(defineProps')
  if (!props) return {}
  const opening = script.indexOf('{', script.indexOf(',', props.after))
  return Object.fromEntries(
    items(inside(script, opening)).flatMap(({ text }) => {
      const [, name, value] = /^(\w+)\s*:\s*([\s\S]+)$/.exec(text) ?? []
      return name ? [[name, oneLine(value).replace(/^\(\) => (?:\((\{.*\})\)|(?=[[{]))/, '$1')]] : []
    }),
  )
}

/**
 * A component's props: each member of the type its `defineProps<…>()` is given, with its default from `withDefaults`
 * (`false` for a boolean with none, as Vue gives it), what its docs say of it, and the values a union of strings allows
 * (`options`).
 */
function propsOf(source: string, script: string, said: Record<string, string> = {}): PropReference[] {
  const props = typeArgument(script, 'defineProps')
  if (!props) return []
  const defaults = defaultsOf(script)
  return membersOfType(props.type, source).map((member) => ({
    name: member.name,
    type: member.type,
    default: defaults[member.name] ?? (/\bboolean\b/.test(member.type) ? 'false' : ''),
    required: !member.optional,
    options: allowedBy(member.type, source),
    text: said[member.name] ?? readComment(member.comment).text,
  }))
}

/** A component's `defineModel`s: `v-model`, or `v-model:<name>`, with its type and what its docs say of it. */
function modelsOf(script: string, said: Record<string, string> = {}): ModelReference[] {
  const models: ModelReference[] = []
  let rest = script
  for (let model = typeArgument(rest, 'defineModel'); model; model = typeArgument(rest, 'defineModel')) {
    const name = /^\(\s*'([\w-]+)'/.exec(rest.slice(model.after))?.[1]
    models.push({ name: name ? `v-model:${name}` : 'v-model', type: oneLine(model.type), text: said[name ?? 'modelValue'] ?? '' })
    rest = rest.slice(model.after)
  }
  return models
}

/** A component's events: the members of the type its `defineEmits<…>()` is given. */
function eventsOf(source: string, script: string, said: Record<string, string> = {}): TagReference[] {
  const emits = typeArgument(script, 'defineEmits')
  if (!emits) return []
  return membersOfType(emits.type, source).map(({ name, type }) => ({ name, type, text: said[name] ?? '' }))
}

// What every field exposes, as "Writing a part" says, in the same words wherever it's exposed.
const EXPOSED_TEXT: Record<string, string> = { el: 'Its native control, the element inside.', focus: 'Moves the focus to it.' }

/** What a component's `defineExpose({ … })` gives a template ref, by name. */
function exposedOf(script: string): TagReference[] {
  const at = script.indexOf('defineExpose(')
  if (at < 0) return []
  const opening = script.indexOf('{', at)
  return items(inside(script, opening)).flatMap(({ text }) => {
    const name = /^(\w+)/.exec(text)?.[1]
    return name ? [{ name, text: EXPOSED_TEXT[name] ?? '' }] : []
  })
}

/** A component's slots: each `<slot name="…">` in its template, `default` for one with no name. */
function slotsOf(template: string, said: Record<string, string> = {}): TagReference[] {
  const names = [...template.matchAll(/<slot\b([^>]*)>/g)].map(([, attributes]) => /name="([\w-]+)"/.exec(attributes)?.[1] ?? 'default')
  return [...new Set(names)].map((name) => ({ name, text: said[name] ?? '' }))
}

export function docsFor(name: string): Partial<ComponentDocs> {
  return COMPONENT_DOCS[name] ?? Object.values(SCRIPT_MODULES).find((module) => module.docs?.[name])?.docs?.[name] ?? {}
}

function component(name: string): ComponentReference | undefined {
  const path = Object.keys(COMPONENTS).find((each) => fileOf(each) === name)
  if (!path) return undefined
  const source = COMPONENTS[path]
  const script = /<script setup[^>]*>([\s\S]*?)<\/script>/.exec(source)?.[1] ?? ''
  const template = /<template>([\s\S]*)<\/template>/.exec(source)?.[1] ?? ''
  const docs = docsFor(name)
  return {
    kind: 'component',
    name,
    file: path.replace('../../', ''),
    text: docs.summary ?? '',
    props: propsOf(source, script, docs.props),
    models: modelsOf(script, docs.models),
    events: eventsOf(source, script, docs.events),
    slots: slotsOf(template, docs.slots),
    cssVariables: Object.entries(docs.cssVariables ?? {}).map(([name, text]) => ({ name, text })),
    exposed: exposedOf(script),
  }
}

/**
 * A function's parameters, each with its type: a destructured one (`{ steps, start }: ZoomOptions`) as its members,
 * each with what the comment's `@param` says of it, or what the member's own comment does.
 */
function paramsOf(list: string, source: string, said: { name: string; text: string }[]): ParamReference[] {
  const textFor = (name: string) => said.find((param) => param.name === name || param.name.endsWith(`.${name}`))?.text ?? ''
  return items(list).flatMap(({ text }) => {
    const destructured = /^\{[\s\S]*?\}\s*:\s*([\s\S]+?)(?:\s*=\s*\{\s*\})?$/.exec(text)
    if (destructured) {
      return membersOfType(destructured[1], source).map((member) => ({
        name: member.name,
        type: member.type,
        text: textFor(member.name) || readComment(member.comment).text,
      }))
    }
    const [, name, type] = /^(?:\.\.\.)?(\w+)\??(?:\s*:\s*([\s\S]+?))?(?:\s*=\s*[\s\S]+)?$/.exec(text) ?? []
    return name ? [{ name, type: type && oneLine(type), text: textFor(name) }] : []
  })
}

/** Where a function's parameter list opens, after its name and any type parameters (`<T>`). */
function parameterListAt(source: string, from: number): number {
  const at = source.slice(from).search(/[(<]/) + from
  return source[at] === '<' ? source.indexOf('(', closing(source, at)) : at
}

/** Where a function's body starts, past `): ReturnType` (an object type's braces included). */
function bodyAt(source: string, from: number): number {
  let at = from
  while (/\s/.test(source[at])) at++
  if (source[at] === ':') {
    at++
    while (/\s/.test(source[at])) at++
    if (source[at] === '{') at = closing(source, at) + 1
  }
  for (; at < source.length; at++) {
    if (source[at] === '{' || source.startsWith('=>', at)) return at
    if (OPENERS[source[at]]) at = closing(source, at)
  }
  return at
}

function fn(name: string): FunctionReference | undefined {
  for (const [path, source] of Object.entries(SCRIPTS)) {
    const at = new RegExp(`^export (?:async )?(?:function ${name}\\b|const ${name}\\b)`, 'm').exec(source)
    if (!at) continue
    const before = source.slice(0, at.index)
    // The comment just above it: the last one before it, with nothing but space between.
    const start = before.lastIndexOf('/**')
    const comment = start >= 0 && /^\/\*\*[\s\S]*?\*\/\s*$/.test(before.slice(start)) ? before.slice(start).trim() : undefined
    const { text, params: said } = readComment(comment)
    const file = path.replace('../../', '')
    const declared = at.index + at[0].length
    const isFunction = /^export (?:async )?function/.test(at[0]) || /^(?::[^=]+)?\s*=\s*(?:async\s*)?(?:<[^>]*>)?\(/.test(source.slice(declared))
    if (!isFunction) {
      const line = source.slice(at.index, source.indexOf('\n', at.index))
      return { kind: 'function', name, file, signature: line.replace(/^export /, '').replace(/\s*[{[]$/, ''), text, params: [] }
    }
    const open = parameterListAt(source, declared)
    const close = closing(source, open)
    const signature = oneLine(source.slice(at.index, bodyAt(source, close + 1)))
      .replace(/^export (async )?/, '')
      .replace(/^const (\w+)(?::[^=]+)? = (?:async )?/, 'const $1 = ')
    return { kind: 'function', name, file, signature, text, params: paramsOf(source.slice(open + 1, close), source, said) }
  }
  return undefined
}

/** The reference for each name in `names`: a component (Capitalised) or a function. Names with none are left out. */
export function referenceFor(names: string[]): Reference[] {
  return names.map((name) => (/^[A-Z][a-z]/.test(name) ? component(name) : fn(name))).filter((each): each is Reference => !!each)
}
