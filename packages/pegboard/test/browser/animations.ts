// Only what's running: a finished one kept at its end (`fill-mode: forwards`) is still listed, and a paused one waits on something else.
const running = (animations: Animation[]) => animations.filter((animation) => animation.playState === 'running')
const ends = (animation: Animation) => animation.effect?.getComputedTiming().endTime !== Infinity

async function finish(moving: () => Animation[]) {
  while (moving().length) await Promise.allSettled(moving().map((animation) => animation.finished))
}

/** Settles once `target` (an element, or a selector finding one) has stopped moving: every animation on it finished, however long a busy machine takes. */
export async function cameToRest(target: string | Element) {
  const element = typeof target === 'string' ? document.querySelector(target)! : target
  await finish(() => running(element.getAnimations()))
}

const nextFrame = () => new Promise(requestAnimationFrame)

/**
 * Settles once the page is drawn, placed (what floats is placed a frame after it's drawn) and everything that grows or
 * slides in has finished; what turns or shimmers for good is left to.
 */
export async function pageCameToRest() {
  await nextFrame()
  await nextFrame()
  await finish(() => running(document.getAnimations()).filter(ends))
}
