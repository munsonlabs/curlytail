import { createKit } from '@curlytail/core'
import { defineStudioEntry } from '@curlytail/builds/entry'
import { label } from './label'

export default defineStudioEntry({ id: 'news', name: label, kit: createKit({ id: 'news' }) })
