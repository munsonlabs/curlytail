import type { Definition, Kit } from '@curlytail/core'
import { describeKit } from '@curlytail/sdk/checks'
import type { AiGuide, Picture, TurnBefore } from '../types/index'
import type { Attempt } from './asking'
import { createEditSchema } from './editSchema'
import { checkedGuide } from './guide'

// What a change to one widget is asked for with: a tweak of the quick model, or a build of the larger one.
export interface WidgetChangeAsked {
  prompt: string
  kind: 'tweak' | 'build'
  kit: Kit
  definition: Definition
  // The variant open, the one to change.
  variant: string
  image?: Picture
  // The change to this widget asked for before, when there's one to follow on from: context, never the widget itself.
  turnBefore?: TurnBefore
  guide?: AiGuide
  attempt?: Attempt<{ edits?: unknown }>
}

// The request for edits to one widget: the kit described and the schema its edits are held to, the widget and the
// variant open, a picture to copy, the turn before it follows on from, and the app's examples for the rules (`guide`).
export function changeRequest({ prompt, kind, kit, definition, variant, image, turnBefore, guide, attempt }: WidgetChangeAsked) {
  const checked = checkedGuide(guide)
  return {
    prompt,
    kind,
    kit: describeKit(kit),
    schema: createEditSchema(kit),
    definition,
    variant,
    ...(checked && { guide: checked }),
    ...(image && { image }),
    ...(turnBefore && { turnBefore }),
    ...(attempt && { attempt }),
  }
}
