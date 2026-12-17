import { studioKit } from './kit'
import { quoteSample, quoteStory, sample, sampleStory } from './sample'

export const ADDRESS = 'https://app.example.com/curlytail'

export const appJson = { format: 1, id: 'sample', name: 'Sample', version: 'a1b2c3d4e5f6', files: ['studio/index.js'] }

export const entry = { kit: studioKit, samples: [sampleStory, quoteStory], widgets: [quoteSample, sample] }
