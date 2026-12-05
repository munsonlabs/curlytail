const SYMBOLS: Record<string, string> = {
  win: '⊞',
  command: '⌘',
  shift: '⇧',
  control: '⌃',
  option: '⌥',
  enter: '↵',
  delete: '⌦',
  backspace: '⌫',
  escape: 'Esc',
  tab: '⇥',
  capslock: '⇪',
  arrowup: '↑',
  arrowright: '→',
  arrowdown: '↓',
  arrowleft: '←',
  pageup: '⇞',
  pagedown: '⇟',
  home: '↖',
  end: '↘',
}

// The keys that differ by platform: a Mac's symbol, and the word on any other keyboard.
const BY_PLATFORM: Record<string, [mac: string, other: string]> = {
  meta: ['⌘', 'Ctrl'],
  ctrl: ['⌃', 'Ctrl'],
  alt: ['⌥', 'Alt'],
}

export const onMac = () => typeof navigator !== 'undefined' && /Macintosh;/.test(navigator.userAgent)

/**
 * A key as a keyboard shows it, from its name as shortcuts write it (`meta`, `shift`, `arrowup`, `k`): `meta` is ⌘ on a
 * Mac and Ctrl elsewhere. Anything it doesn't name is drawn as it is.
 */
export function keyLabel(key: string, mac = onMac()): string {
  const platform = BY_PLATFORM[key]
  if (platform) return platform[mac ? 0 : 1]
  return SYMBOLS[key] ?? key.toUpperCase()
}
