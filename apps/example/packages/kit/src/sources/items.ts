import type { FieldSpec } from '@curlytail/core'

const string: FieldSpec = { type: 'string' }
const boolean: FieldSpec = { type: 'boolean' }

export const STORY_ITEM: FieldSpec = {
  type: 'object',
  fields: { id: string, kind: string, headline: string, standfirst: string, section: string, image: string, locked: boolean },
}

export const EDITION_ITEM: FieldSpec = {
  type: 'object',
  fields: {
    id: string,
    title: string,
    date: string,
    summary: string,
    cost: string,
    isFree: boolean,
    cover: string,
    progress: { type: 'number' },
    isDownloading: boolean,
    isDownloaded: boolean,
    canDownload: boolean,
  },
}

export const TERM_ITEM: FieldSpec = { type: 'object', fields: { name: string, isFollowed: boolean } }
