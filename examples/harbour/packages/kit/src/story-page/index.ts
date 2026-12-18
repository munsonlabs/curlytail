import type { Definition } from '@curlytail/core'
import body from './widgets/story-page-body.json'
import header from './widgets/story-page-header.json'

export const storyPageWidgets = [header, body] as Definition[]

export const storyPageParts = { header: header.id, body: body.id }
