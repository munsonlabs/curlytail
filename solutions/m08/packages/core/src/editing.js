// What an editor uses beside what an app does (`@curlytail/core/editing`).
export { findNode, idsIn } from './definitions/tree.js'
export { validateDefinition, hasErrors } from './definitions/validate.js'
export { parseAction, parsePath, readPath, valuesInScope } from './definitions/paths.js'
export { CONDITION_OPS, hasTest, matchDefinition, singleTests, takesList } from './definitions/match.js'
export { SIZES, widthToSize } from './definitions/variants.js'
export { slotAccepts, slotNames } from './definitions/slots.js'
