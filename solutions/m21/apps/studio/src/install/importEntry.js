// On its own, so a test can stand in for it. `@vite-ignore`: the address is only known as the studio runs.
export const importEntry = (url) => import(/* @vite-ignore */ url)
