import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { admit, hasErrors } from '@curlytail/core/editing'
import type { Definition, Kit } from '@curlytail/core'
import type { Admitted } from '@curlytail/core/editing'
import { Mistyped } from './mistyped'

interface WidgetFile {
  path: string
  widgets: unknown[]
  // The file as it's written back with these widgets: one widget, a list, or a library's `{ widgets }`.
  written: (widgets: Definition[]) => unknown
}

async function readWidgetFile(cwd: string, path: string): Promise<WidgetFile> {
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

export const readWidgetFiles = (cwd: string, paths: string[]) => Promise.all(paths.map((path) => readWidgetFile(cwd, path)))

const isWidget = (widget: unknown): widget is Definition => typeof (widget as Definition | undefined)?.root === 'object'

// Every widget of every file named, as a studio's library is, so a component kept in one file is known in the others.
export const widgetsOfFiles = (files: WidgetFile[]): Definition[] => files.flatMap((file) => file.widgets.filter(isWidget))

// As a studio takes a widget in: brought up through the format's steps and the props the kit renamed, then checked
// with the library's components.
export function admitFile(kit: Kit, file: WidgetFile, library: Definition[]): Admitted[] {
  return file.widgets.map((widget) => admit(kit, widget, { definitions: library }))
}

export const anyErrors = (admitted: Admitted[]) => admitted.some((each) => hasErrors(each.problems))
