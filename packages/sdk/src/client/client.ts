import { draftingClient } from './draftingClient'
import { type RequestsOptions, createRequests } from './requests'
import { createRevisionTracker } from './revisions'
import { studioClient } from './studioClient'

// A module's own client is made over the same requests and revisions, so it sends what this one does and its saves
// keep the same revisions.
export function createClient({ base = '', headers = {}, unauthorized }: RequestsOptions = {}) {
  const requests = createRequests({ base, headers, unauthorized })
  const revisions = createRevisionTracker(requests)
  return { base, requests, revisions, ...studioClient(requests), ...draftingClient(requests, revisions) }
}

export type Client = ReturnType<typeof createClient>
