import { createKit } from '@curlytail/core'
import { defineApp } from '@curlytail/builds/app'
import { label } from './label'

export default defineApp({ id: 'news', name: label, kit: createKit({ id: 'news' }) })
