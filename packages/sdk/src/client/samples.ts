export type SamplesRead = { list: Record<string, unknown>[]; error?: undefined } | { error: string; list?: undefined }

const isSample = (sample: unknown) => !!sample && typeof sample === 'object' && !Array.isArray(sample)

// An app's API sends a list, or an object holding one (`{ "items": [...] }`): its first list is the samples.
export function samplesFrom(value: unknown): SamplesRead {
  const list = Array.isArray(value) ? value : value && typeof value === 'object' ? Object.values(value).find(Array.isArray) : undefined
  if (!Array.isArray(list)) return { error: 'Send a list of samples, or an object with one, like { "items": [...] }.' }
  const bad = list.findIndex((sample) => !isSample(sample))
  if (bad >= 0) return { error: `Sample ${bad + 1} isn’t an object.` }
  return { list }
}

export interface FetchSamplesOptions {
  headers?: Record<string, string>
  from?: (json: unknown, url: string) => Record<string, unknown>[] | undefined
}

// The API has to let this page's origin read it (CORS).
export async function fetchSamples(url: string, { headers, from }: FetchSamplesOptions = {}): Promise<SamplesRead & { feed?: unknown }> {
  const response = await fetch(url, { headers: { accept: 'application/json', ...headers } }).catch(() => undefined)
  if (!response) return { error: `Couldn’t reach ${url}: is it up, and does it let this site read it (CORS)?` }
  if (!response.ok) return { error: `${url} answered ${response.status}.` }
  const json: unknown = await response.json().catch(() => undefined)
  if (json === undefined) return { error: `${url} didn’t send JSON.` }
  const own = from?.(json, url)
  const read = own ? { list: own } : samplesFrom(json)
  return read.list ? { ...read, feed: json } : read
}
