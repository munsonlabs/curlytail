import { isComponent } from '../components/componentSpec'
import { withComponentSpecs } from '../components/specs'
import { readDefinition } from '../definitions/read'
import type { Definition, Kit } from '../types'

export { errorsOnly, hasErrors, validateDefinition } from '../definitions/validate'

// As each widget was checked when it was published, and as it draws: with the library's own components and the Slot.
export const checkingKit = (kit: Kit, given: readonly unknown[]): Kit =>
  withComponentSpecs(
    kit,
    (given as Definition[]).filter(isComponent).map((component) => readDefinition(kit, component).definition),
  )
