import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { wholeAddress } from '../feed/addresses'
import { bridgeOf } from './bridge'

const isDate = (value: string | undefined): value is string => !!value && !Number.isNaN(Date.parse(value))

export const eventSource = defineSource<Story>({
  id: 'event',
  label: 'Event',
  fields: {
    start: { type: 'string', description: 'When it starts, for a Time block' },
    dateText: { type: 'string', description: 'Its own date line, to show instead, when it has one' },
    description: { type: 'string', description: 'What it is: its body, else its standfirst' },
    location: { type: 'string', description: 'Where it happens' },
    canAddToCalendar: { type: 'boolean', description: 'It has a start and an end' },
    calendarLabel: { type: 'string', description: '"Add to calendar", or "In your calendar" once added' },
    isInCalendar: { type: 'boolean', description: 'The reader added it' },
    href: { type: 'string', description: 'Its organiser’s page' },
    addToCalendar: { type: 'action', description: 'Add it to the reader’s calendar' },
    findOutMore: { type: 'action', description: 'Open its organiser’s page' },
  },
  setup: ({ data, context }) => ({
    start: computed(() => (isDate(data.value.startsAt) ? new Date(data.value.startsAt).toISOString() : undefined)),
    dateText: computed(() => data.value.dateLine),
    description: computed(() => data.value.body ?? data.value.standfirst),
    location: computed(() => data.value.place),
    canAddToCalendar: computed(() => isDate(data.value.startsAt) && isDate(data.value.endsAt)),
    calendarLabel: computed(() => (data.value.inCalendar ? 'In your calendar' : 'Add to calendar')),
    isInCalendar: computed(() => data.value.inCalendar === true),
    href: computed(() => data.value.link),
    addToCalendar() {
      bridgeOf(context)?.addToCalendar(data.value.id)
      bridgeOf(context)?.track('event-added', { story: data.value.id })
    },
    findOutMore() {
      if (data.value.link) bridgeOf(context)?.openLink(wholeAddress(data.value.link))
    },
  }),
})
