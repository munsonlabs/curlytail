import { defineSource } from '@curlytail/core'
import { bridgeOf } from './context'

const string = (description: string) => ({ type: 'string' as const, description })

// The app's own words by id, in the reader's language: open, so any id the app has binds, these offered by name.
export const stringsSource = defineSource({
  id: 'strings',
  label: 'Strings',
  open: true,
  fields: {
    follow: string('Follow, on a term'),
    following: string('Following, on a term followed'),
    show_more: string('Show more'),
    show_less: string('Show fewer'),
    read_time: string('How long a story takes to read, {time} where it goes'),
    save: string('Save, to a screen reader'),
    share: string('Share, to a screen reader'),
  },
  setup: ({ context }) => bridgeOf(context)?.strings ?? {},
})
