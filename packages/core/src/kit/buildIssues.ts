import type { BuildIssue, BuiltApp, Definition } from '../types'
import { manifestIssues } from './manifestIssues'

// What each build out there couldn't draw of a release's widgets, each issue naming the build and the widget.
export const buildIssues = (builds: readonly BuiltApp[], widgets: readonly Definition[]): BuildIssue[] =>
  builds.flatMap((build) =>
    widgets.flatMap((widget) =>
      manifestIssues(build.manifest, widget, widgets).map((problem) => ({ ...problem, build: build.name, part: widget.name ?? widget.id })),
    ),
  )
