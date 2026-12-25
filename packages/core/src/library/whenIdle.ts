// Once the page has nothing better to do; a page with no idle callback (Safari's) waits a moment instead.
export const whenIdle = (): Promise<void> =>
  new Promise((then) => ('requestIdleCallback' in globalThis ? requestIdleCallback(() => then()) : setTimeout(then, 50)))
