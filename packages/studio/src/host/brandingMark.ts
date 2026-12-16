const storedAs = (key: string) => `curlytail-branding-${key}`

// Known once the settings are read and, when they give none, the app is in: until then the one this browser drew last,
// so a page never flashes Curlytail's mark before the studio's own.
export function markSvg({
  fromSettings,
  fromApp,
  settingsRead,
  appSettled,
  remembered,
}: {
  fromSettings?: string
  fromApp?: string
  settingsRead: boolean
  appSettled: boolean
  remembered?: string
}): { svg?: string; known: boolean } {
  const known = settingsRead && (!!fromSettings || appSettled)
  return { svg: (known ? fromSettings || fromApp : remembered) || undefined, known }
}

export function rememberedMark(key: string): string | undefined {
  try {
    return globalThis.localStorage?.getItem(storedAs(key)) || undefined
  } catch {
    return undefined
  }
}

export function rememberMark(key: string, svg: string | undefined) {
  try {
    if (svg) globalThis.localStorage?.setItem(storedAs(key), svg)
    else globalThis.localStorage?.removeItem(storedAs(key))
  } catch {
    // A browser that keeps nothing draws the mark once it's read.
  }
}
