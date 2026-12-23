import type { Component } from 'vue'
import type { PartName, PluginGifts, PluginPart, PluginPartWith, ShownPart, Editor, EditorPlugin } from '../types'
import type { ServiceOf, StudioServices } from '../types/services'

const asPart = (part: PluginPart): PluginPartWith =>
  typeof part === 'object' && 'component' in part ? (part as PluginPartWith) : { component: part as Component }

export function usePlugins(plugins: () => readonly EditorPlugin[], editor: () => Editor) {
  const service: ServiceOf = (name) =>
    plugins().reduce<StudioServices[typeof name] | undefined>((found, plugin) => plugin.provides?.[name] ?? found, undefined)

  const shownParts = (part: PartName): ShownPart[] =>
    plugins().flatMap((plugin) =>
      (plugin[part] ?? []).flatMap((given, at) => {
        const { component, props, show, menu } = asPart(given)
        if (show && !show(editor())) return []
        const values = typeof props === 'function' ? props(editor()) : (props ?? {})
        return [{ key: `${plugin.name}:${at}`, component, props: values, menu }]
      }),
    )

  const fromPlugins = <Key extends keyof PluginGifts>(key: Key): PluginGifts[Key][] =>
    plugins().flatMap((plugin) => {
      const given = plugin[key] as unknown
      return ((typeof given === 'function' ? given(editor()) : given) ?? []) as PluginGifts[Key][]
    })

  return { service, shownParts, fromPlugins }
}
