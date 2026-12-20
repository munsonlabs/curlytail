import type { Story } from 'example-bridge'

export const isStory = (value: unknown): value is Story => !!value && typeof value === 'object' && 'id' in value && 'kind' in value
