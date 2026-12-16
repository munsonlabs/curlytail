import { defineApp } from '@curlytail/builds/app'
import { samples, storiesKit, widgets } from './index'

export default defineApp({ id: 'stories', name: 'Stories', kit: storiesKit, samples, widgets })
