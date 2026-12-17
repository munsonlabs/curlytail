import { defineApp } from '@curlytail/builds/app'
import { samples, storiesKit, widgets } from './index.js'

/** What a studio edits the feed's widgets with: the app, its kit, stories to draw with, and the widgets to start from. */
export default defineApp({ id: 'stories', name: 'Stories', kit: storiesKit, samples, widgets })
