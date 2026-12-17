import type { BuildIssue, BuiltApp, Definition, LayoutDefinition } from '../types'
import { layoutManifestIssues, manifestIssues } from './manifestIssues'

// What each build out there couldn't draw of a release's widgets and layouts, each issue naming the build and the part.
export const buildIssues = (builds: readonly BuiltApp[], widgets: readonly Definition[], layouts: readonly LayoutDefinition[] = []): BuildIssue[] =>
  builds.flatMap((build) => [
    ...widgets.flatMap((widget) =>
      manifestIssues(build.manifest, widget, widgets).map((problem) => ({ ...problem, build: build.name, part: widget.name ?? widget.id })),
    ),
    ...layouts.flatMap((layout) =>
      layoutManifestIssues(build.manifest, layout).map((problem) => ({ ...problem, build: build.name, part: layout.name ?? layout.id })),
    ),
  ])
