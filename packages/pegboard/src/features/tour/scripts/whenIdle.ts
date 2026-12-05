import { isTyping } from '../../../utils/isTyping'

const INPUT = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'input'] as const

const busy = () => {
  const focused = document.activeElement
  return !!focused && (isTyping({ target: focused }) || !!focused.closest('[role="dialog"]'))
}

/**
 * Runs `then` once nothing has been pressed, moved, scrolled or typed for `quietFor` ms, and focus isn't in a field or
 * a dialog. Answers a function that stops waiting.
 */
export function whenIdle(then: () => void, quietFor: number): () => void {
  let timer = setTimeout(settle, quietFor)

  function restart() {
    clearTimeout(timer)
    timer = setTimeout(settle, quietFor)
  }
  function stop() {
    clearTimeout(timer)
    for (const type of INPUT) window.removeEventListener(type, restart, true)
  }
  function settle() {
    if (busy()) return restart()
    stop()
    then()
  }

  for (const type of INPUT) window.addEventListener(type, restart, { capture: true, passive: true })
  return stop
}
