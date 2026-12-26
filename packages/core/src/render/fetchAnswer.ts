import type { FetchAnswerOptions, Kit, FetchFile, Reader } from '../types'

// The cards of one page asking for one URL within this many milliseconds share one request.
const SHARED_FOR = 2_000

interface Shared {
  at: number
  answer: Promise<unknown>
}

// By the fetch that asked, the kit's own or the browser's, so two apps on one page never share an answer.
const sharedAnswers = new WeakMap<FetchFile, Map<string, Shared>>()

function answersOf(fetchFile: FetchFile): Map<string, Shared> {
  let answers = sharedAnswers.get(fetchFile)
  if (!answers) sharedAnswers.set(fetchFile, (answers = new Map()))
  return answers
}

// An answer older than sharing lasts is let go, so a page asking for many addresses over hours doesn't keep them all.
function forgetOld(answers: Map<string, Shared>) {
  const now = Date.now()
  for (const [key, shared] of answers) if (now - shared.at >= SHARED_FOR) answers.delete(key)
}

function fetchJson(fetchFile: FetchFile, url: string, headers: Record<string, string> | undefined): Promise<unknown> {
  const answers = answersOf(fetchFile)
  forgetOld(answers)
  const key = headers ? `${url} ${JSON.stringify(headers)}` : url
  const shared = answers.get(key)
  if (shared) return shared.answer
  const answer = (headers ? fetchFile(url, { headers }) : fetchFile(url)).then((response) => {
    if (!response.ok) throw new Error(`${url} answered ${response.status}`)
    return response.json()
  })
  answers.set(key, { at: Date.now(), answer })
  // A failure isn't shared: the next to ask asks again.
  answer.catch(() => answers.delete(key))
  return answer
}

const readsFrom = (reader: Reader, url: string): boolean => !reader.origins || (URL.canParse(url) && reader.origins.includes(new URL(url).origin))

// No Vue, so Node can ask too: the JSON at a URL, with the reader's headers, read into the app's own shape.
export async function fetchAnswer(kit: Kit, url: string, { reader: name, context, data }: FetchAnswerOptions = {}): Promise<unknown> {
  const reader = name === undefined ? undefined : kit.readers[name]
  if (name !== undefined && !reader) throw new Error(`[curlytail] The app hasn't got the reader "${name}"`)
  if (reader && !readsFrom(reader, url)) throw new Error(`${url} isn't where the reader "${name}" reads from`)
  const asked = { url, context, data }
  const headers = reader?.headers?.(asked)
  const json = await fetchJson(kit.fetch ?? globalThis.fetch, url, headers && Object.keys(headers).length ? headers : undefined)
  return reader?.read ? reader.read(json, asked) : json
}
