import { createKit, defineSource } from '@curlytail/core'
import { defineApp } from '@curlytail/builds/app'

const story = defineSource({ id: 'story', fields: { title: { type: 'string' } }, setup: ({ data }) => data })

export default defineApp({ id: 'news', kit: createKit({ id: 'news' }), webviews: [{ id: 'story-page', sources: [story], parts: {} }] })
