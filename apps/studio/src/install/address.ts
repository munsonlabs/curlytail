const REMEMBERED = 'curlytail-studio:app-address'

export const appAddress = (typed: string) => typed.trim().replace(/\/+$/, '')

// Storage can be turned off, or full: the studio still works, and only forgets.
function stored(): string | null {
  try {
    return localStorage.getItem(REMEMBERED)
  } catch {
    return null
  }
}

export const rememberedAddress = (): string => stored() ?? import.meta.env.VITE_APP_ADDRESS ?? ''

export function rememberAddress(address: string): void {
  try {
    localStorage.setItem(REMEMBERED, address)
  } catch {
    // Not remembered: storage is off.
  }
}
