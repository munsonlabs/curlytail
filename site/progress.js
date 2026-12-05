import { reactive, watch } from 'vue'

const KEY = 'curlytail-tutorial:progress'

/** What's kept in this browser: the chapters marked done, and each "your turn" task ticked, by id. */
function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}

const saved = read()
export const progress = reactive({ done: saved.done ?? {}, tasks: saved.tasks ?? {} })

watch(
  progress,
  (value) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(value))
    } catch {
      // A private window, or storage turned off: progress lasts until the page closes.
    }
  },
  { deep: true },
)

export const isDone = (slug) => !!progress.done[slug]
export const setDone = (slug, done) => {
  if (done) progress.done[slug] = true
  else delete progress.done[slug]
}
