import { iconAdvice, iconNamesFor } from '../checks/icons'
import { formatIssue } from '../checks/issues'
import type { LoadedKit } from './kit'
import { Mistyped } from './mistyped'
import { admitFile, anyErrors, widgetsOfFiles, readWidgetFiles, writeWidgetFile } from './widgetFiles'

export interface Printing {
  cwd: string
  out: (line: string) => void
  fetch?: typeof fetch
}

const indented = (lines: string[]) => lines.map((line) => `  ${line}`).join('\n')

// Every problem with each widget, each icon its set hasn't got, or "ok": 1 when any has an error; a warning or an icon
// is said, but a studio would save the widget all the same.
export async function validate(paths: string[], { kit }: LoadedKit, { cwd, out, fetch: fetchFile }: Printing): Promise<number> {
  if (!paths.length) throw new Mistyped('Name a widget file or more to validate: curlytail validate card.json.')
  const iconNames = await iconNamesFor(kit, fetchFile)
  const files = await readWidgetFiles(cwd, paths)
  const library = widgetsOfFiles(files)
  let failed = false
  for (const file of files) {
    const admitted = admitFile(kit, file, library)
    failed ||= anyErrors(admitted)
    const many = admitted.length > 1
    const lines = admitted.flatMap(({ definition, problems }) =>
      problems.map((problem) => formatIssue(problem, { severity: true, prefix: many ? definition.id : undefined })),
    )
    const advice = iconAdvice(
      admitted.map(({ definition }) => definition),
      { kit, iconNames },
    ).map((line) => `advice ${line}`)
    const said = [...lines, ...advice]
    out(said.length ? `${file.path}\n${indented(said)}` : `${file.path}: ok`)
  }
  return failed ? 1 : 0
}

// Each file's widgets brought up to the version a studio writes, through the format's steps and the props the kit
// renamed, and written back, saying what changed; one already current is left as it is. 1 when one still has an error.
export async function migrate(paths: string[], { kit }: LoadedKit, { cwd, out }: Printing): Promise<number> {
  if (!paths.length) throw new Mistyped('Name a widget file or more to migrate: curlytail migrate card.json.')
  const files = await readWidgetFiles(cwd, paths)
  const library = widgetsOfFiles(files)
  let failed = false
  for (const file of files) {
    const admitted = admitFile(kit, file, library)
    failed ||= anyErrors(admitted)
    const changes = admitted.flatMap((each) => each.changes)
    if (changes.length)
      await writeWidgetFile(
        cwd,
        file,
        admitted.map((each) => each.definition),
      )
    out(changes.length ? `${file.path}\n${indented(changes)}` : `${file.path}: up to date`)
  }
  return failed ? 1 : 0
}
