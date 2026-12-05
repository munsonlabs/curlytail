type Outside = CustomEvent<{ originalEvent: Event }>

/**
 * The events a dialog, drawer or popover is bound to, so it closes only as it should: one that isn't `dismissible`
 * stays on Escape and a click outside (calling `prevented`); one that is ignores a click on something that's already
 * gone from the page (a menu item that removed itself, say), which would otherwise read as outside.
 */
export function closeOnlyFrom(dismissible: boolean, prevented: () => void): Record<string, (event: Event) => void> {
  if (!dismissible) {
    const stay = (event: Event) => {
      event.preventDefault()
      prevented()
    }
    return { interactOutside: stay, escapeKeyDown: stay }
  }
  return {
    pointerDownOutside: (event) => {
      const target = (event as Outside).detail.originalEvent.target as Node | null
      if (!target?.isConnected) event.preventDefault()
    },
  }
}

/**
 * Whether an Escape pressed now belongs to something open over the page (a menu, a popover, a select's list, a dialog),
 * which Reka UI closes on it: its top layer, unless that one stays open (`data-dismissible="false"`, on a part that isn't
 * `dismissible`). A tooltip isn't counted.
 */
export function escapeClosesALayer(): boolean {
  const layers = [...document.querySelectorAll('[data-dismissable-layer]:not([data-state="closed"])')].filter(
    (layer) => !layer.querySelector(':scope > [role="tooltip"]'),
  )
  const top = layers.at(-1)
  return !!top && top.getAttribute('data-dismissible') !== 'false'
}
