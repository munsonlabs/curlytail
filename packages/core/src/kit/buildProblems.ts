import type { BuildProblem, BuiltApp, Definition, LayoutDefinition } from '../types'
import { layoutManifestProblems, manifestProblems } from './manifestProblems'

// What each build out there couldn't draw of a release's widgets and layouts, each problem naming the build and the part.
export const buildProblems = (
  builds: readonly BuiltApp[],
  widgets: readonly Definition[],
  layouts: readonly LayoutDefinition[] = [],
): BuildProblem[] =>
  builds.flatMap((build) => [
    ...widgets.flatMap((widget) =>
      manifestProblems(build.manifest, widget, widgets).map((problem) => ({ ...problem, build: build.name, part: widget.name ?? widget.id })),
    ),
    ...layouts.flatMap((layout) =>
      layoutManifestProblems(build.manifest, layout).map((problem) => ({ ...problem, build: build.name, part: layout.name ?? layout.id })),
    ),
  ])
