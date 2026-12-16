import { defineModule } from '@curlytail/editor/host'
import { notesService } from './notesService.js'

/** The notes module in the studio: a Notes tab for each library, its first line on the overview, and the `notes` service. */
export default defineModule({
  name: 'notes',
  pages: [{ path: 'libraries/:library/notes', name: 'notes', component: () => import('./NotesPage.vue'), tab: { label: 'Notes' } }],
  parts: { 'library-overview': () => import('./NotesLine.vue') },
  provides: (host) => ({ notes: notesService(host) }),
})
