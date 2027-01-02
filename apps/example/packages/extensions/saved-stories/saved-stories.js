const TAG = 'example-saved-stories'

const STYLE = `
  :host { display: block; font-family: var(--w-font, inherit); color: var(--w-text, inherit); }
  .head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: var(--w-space-2, 8px); }
  .heading { font-family: var(--w-title-font, inherit); font-size: var(--w-text-lg, 1.05rem); font-weight: var(--w-weight-bold, 700); }
  .count { font-size: var(--w-caption-size, 0.8rem); color: var(--w-muted, inherit); }
  ul { display: grid; gap: var(--w-space-2, 8px); margin: 0; padding: 0; list-style: none; }
  .row { display: flex; align-items: center; gap: var(--w-space-3, 12px); }
  .picture { width: 3.5rem; height: 3.5rem; flex-shrink: 0; object-fit: cover; border-radius: var(--w-radius-sm, 6px); background: var(--w-image-bg, #eee); }
  .words { display: grid; flex: 1; min-width: 0; gap: 2px; }
  .section { font-size: var(--w-caption-size, 0.75rem); color: var(--w-accent, inherit); text-transform: uppercase; letter-spacing: 0.04em; }
  .headline { font-size: var(--w-text-sm, 0.9rem); font-weight: var(--w-weight-medium, 600); line-height: 1.3; }
  .unsave { flex-shrink: 0; padding: 4px 10px; border: 1px solid var(--w-border, #ddd); border-radius: var(--w-radius-full, 999px); background: none; color: inherit; font: inherit; font-size: var(--w-caption-size, 0.75rem); cursor: pointer; }
  .empty { margin: 0; font-size: var(--w-text-sm, 0.9rem); color: var(--w-muted, inherit); }
`

const ROW = `
  <li class="row">
    <img class="picture" alt="" />
    <span class="words"><span class="section"></span><span class="headline"></span></span>
    <button type="button" class="unsave">Unsave</button>
  </li>`

class ExampleSavedStories extends HTMLElement {
  #handle
  #stop
  #stories = []
  #heading = 'Saved for later'

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
  }

  get curlytail() {
    return this.#handle
  }

  set curlytail(handle) {
    this.#handle = handle
    if (this.isConnected) this.#listen()
  }

  get heading() {
    return this.#heading
  }

  set heading(value) {
    this.#heading = String(value ?? '')
    this.draw()
  }

  connectedCallback() {
    this.#listen()
    this.draw()
  }

  disconnectedCallback() {
    this.#stop?.()
    this.#stop = undefined
  }

  #listen() {
    this.#stop?.()
    this.#stop = this.#handle?.subscribe('app.savedStories', (stories) => {
      this.#stories = Array.isArray(stories) ? stories : []
      this.draw()
    })
  }

  draw() {
    const stories = this.#stories
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="head"><span class="heading"></span><span class="count"></span></div>
      ${stories.length ? `<ul>${ROW.repeat(stories.length)}</ul>` : '<p class="empty">Nothing saved yet: tap Save on a story to keep it here.</p>'}`
    this.shadowRoot.querySelector('.heading').textContent = this.#heading
    this.shadowRoot.querySelector('.count').textContent = stories.length ? `${stories.length} saved` : ''
    this.shadowRoot.querySelectorAll('.row').forEach((row, at) => this.#fill(row, stories[at]))
  }

  #fill(row, story) {
    row.querySelector('.headline').textContent = story.headline ?? ''
    row.querySelector('.section').textContent = story.section ?? ''
    const picture = row.querySelector('.picture')
    if (story.image) picture.src = story.image
    else picture.remove()
    const unsave = row.querySelector('.unsave')
    unsave.setAttribute('aria-label', `Unsave ${story.headline ?? ''}`.trim())
    unsave.addEventListener('click', (event) => {
      event.stopPropagation()
      this.#handle?.do('actions.unsave', story.id)
    })
  }
}

if (globalThis.customElements && !customElements.get(TAG)) customElements.define(TAG, ExampleSavedStories)

export default {
  blocks: [
    {
      type: 'ExampleSavedStories',
      label: 'Saved stories',
      description: 'The reader’s saved stories, kept up to date as they save and unsave anywhere, each with Unsave',
      icon: 'i-lucide-bookmark',
      group: 'Reader',
      element: TAG,
      container: false,
      handle: true,
      props: {
        heading: { type: 'string', default: 'Saved for later', accepts: ['string'] },
      },
    },
  ],
}
