import { computed, watchEffect } from 'vue'
import type { Ref } from 'vue'
import { withComponents } from '../components/withComponents'
import { matchDefinition } from '../definitions/match'
import { readDefinition } from '../definitions/read'
import { injectKit } from '../kit/provide'
import type { Definition, Kit } from '../types'
import { heldWhileSeen } from './heldWhileSeen'
import { drawsHere, injectNesting, MAX_DEPTH } from './nesting'

interface Choosing {
  kit?: Kit
  definition?: Definition
  definitions?: readonly Definition[]
  data?: unknown
}

type Nesting = ReturnType<typeof injectNesting>

export function useChosenWidget(props: Choosing, parent: Nesting, element: Readonly<Ref<HTMLElement | undefined>>) {
  const providedKit = injectKit()
  const givenKit = computed(() => {
    const found = props.kit ?? providedKit
    if (!found) throw new Error('[curlytail] <Widget> needs a kit: pass `kit`, or call provideKit() in a component above it.')
    return found
  })
  const kit = computed(() => withComponents(givenKit.value, props.definitions))

  function found(): Definition | undefined {
    if (props.definition) return props.definition
    if (!props.definitions) throw new Error('[curlytail] <Widget> needs a `definition` to draw, or `definitions` to pick one from by its data.')
    // A library's index picks, so a broader widget loaded first never draws what a narrower one before it in the index
    // matches: nothing's drawn until the one picked is loaded.
    const library = givenKit.value.library
    if (library) {
      const picked = library.pick(props.data, { except: parent?.ancestors ?? [] })
      return props.definitions.find((one) => one.id === picked)
    }
    // Inside another, the first that matches of those not drawn above it: one that is would draw nothing.
    return matchDefinition(props.data, parent ? props.definitions.filter((each) => drawsHere(each.id, parent)) : props.definitions)
  }

  // What's published is never rewritten, only brought up as it's read.
  const definition = computed(() => {
    const chosen = found()
    return chosen && drawsHere(chosen.id, parent) ? readDefinition(kit.value, chosen).definition : undefined
  })

  // A preview's loader draws each change at once.
  const drawn = heldWhileSeen(
    () => definition.value,
    element,
    () => !!givenKit.value.library?.holdsWhileSeen,
  )

  // Never one drawn around it, nor deeper than a widget may nest.
  watchEffect(() => {
    const library = givenKit.value.library
    if (!library || props.definition || !props.definitions || definition.value || (parent && parent.depth >= MAX_DEPTH)) return
    library.loadFor(props.data, { except: parent?.ancestors ?? [] }).catch(() => undefined)
  })

  return { givenKit, kit, drawn }
}
