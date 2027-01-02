import { createKit, defineSource } from '@curlytail/core'
import { defineStudioEntry } from '@curlytail/builds/entry'

const story = defineSource({ id: 'story', fields: { title: { type: 'string' } }, setup: ({ data }) => data })

export default defineStudioEntry({ id: 'news', kit: createKit({ id: 'news' }), webviews: [{ id: 'story-page', sources: [story], parts: {} }] })
