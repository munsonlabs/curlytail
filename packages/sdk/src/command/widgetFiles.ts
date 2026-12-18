import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { admit, hasErrors } from '@curlytail/core/editing'
import type { Admitted, Definition, Kit } from '@curlytail/core'
import { Mistyped } from './mistyped'

export interface WidgetFile {
  path: string
  widgets: unknown[]
  // The file as it's written back with these widgets: one widget, a list, or a library's `{ widgets }`.
  written: (widgets: Definition[]) => unknown
}

export async function readWidgetFile(cwd: string, path: string): Promise<WidgetFile> {
  const text = await readFile(resolve(cwd, path), 'utf8').catch(() => {
    throw new Mistyped(`There's no file at ${path}.`)
  })
  let value: any
  try {
    value = JSON.parse(text)
  } catch (error) {
    throw new Mistyped(`${path} isn't JSON: ${(error as Error).message}`)
  }
  if (Array.isArray(value)) return { path, widgets: value, written: (widgets) => widgets }
  if (Array.isArray(value?.widgets)) return { path, widgets: value.widgets, written: (widgets) => ({ ...value, widgets }) }
  return { path, widgets: [value], written: ([widget]) => widget }
}

export const writeWidgetFile = (cwd: string, file: WidgetFile, widgets: Definition[]) =>
  writeFile(resolve(cwd, file.path), `${JSON.stringify(file.written(widgets), null, 2)}\n`)

// As a studio takes a widget in: brought up through the format's steps and the props the kit renamed, then checked,
// each beside the rest of its file, so a component one of them uses is known.
export function admitFile(kit: Kit, file: WidgetFile): Admitted[] {
  const library = file.widgets.filter((widget): widget is Definition => typeof (widget as Definition | undefined)?.root === 'object')
  return file.widgets.map((widget) => admit(kit, widget, { library }))
}

export const anyErrors = (admitted: Admitted[]) => admitted.some((each) => hasErrors(each.problems))
