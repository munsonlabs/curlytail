import { createKit } from '@curlytail/core'
import { defineApp } from '@curlytail/builds/app'

export default defineApp({ id: 'news', kit: createKit({ id: 'news' }), webviews: [{ id: 'story-page', kit: createKit({ id: 'story' }) }] })
