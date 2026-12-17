import type { LayoutDefinition, Test } from '@curlytail/core'

export function withMatchTest(layout: LayoutDefinition, at: number, test: Test | undefined): LayoutDefinition {
  const tests: (Test | undefined)[] = [...(layout.match ?? [])]
  tests[at] = test
  const match = tests.filter((each): each is Test => each !== undefined)
  const { match: _, ...rest } = layout
  return match.length ? { ...rest, match } : rest
}

export function setFullWidth(layout: LayoutDefinition, widget: string, full: boolean): LayoutDefinition {
  const { [widget]: _, ...others } = layout.widths ?? {}
  const widths: Record<string, 'full'> = full ? { ...others, [widget]: 'full' } : others
  const { widths: __, ...rest } = layout
  return Object.keys(widths).length ? { ...rest, widths } : rest
}
