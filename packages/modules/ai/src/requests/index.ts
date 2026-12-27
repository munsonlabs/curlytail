export { type Attempt, type AskingUntilItFits, MAX_ATTEMPTS, askUntilItFits } from './asking'
export { createEditSchema, createWidgetsSchema } from './editSchema'
export { type Edit, type EditProblem, applyEdits } from './edits'
export { changeRequest } from './widgetChange'
export { checkedGuide } from './guide'
export { type Look, pixelsOf } from './sizes'
export { narrowAdvice } from './narrow'
export { spacingAdvice } from './spacing'
export { coverageAdvice, kindField, repetitionAdvice, scoreLibrary, splitAdvice } from './coverage'
export { checkNewWidgets, newWidgetsRequest, samplesToBuildFor } from './newWidgets'
export { type NewSampleAsked, type SampleAnswer, checkSample, sampleRequest } from './newSample'
export { checkChangedLayout, checkNewLayout, newLayoutRequest, slotChanges } from './newLayout'
export { AI_BLOCK_GROUP, aiBlocksFiles, blockCodeProblems, blockName, blockRequest, blockSpecProblems, checkBlock } from './newBlock'
export type {
  AiGuide,
  BlockAnswer,
  BlockAsked,
  BlockChecking,
  BlockRequest,
  BlockTried,
  LayoutAnswer,
  LibraryScore,
  MadeBlock,
  NewLayoutAsked,
  NewLayoutChecked,
  NewWidgetsAsked,
  NewWidgetsChecked,
  NewWidgetsPassed,
  SampleKey,
  SlotChanges,
  WidgetsAnswer,
} from '../types/index'
