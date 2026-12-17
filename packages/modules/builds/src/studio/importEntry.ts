export const importEntry = (url: string): Promise<{ default?: unknown }> => import(/* @vite-ignore */ url)
