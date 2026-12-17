// In development Vue says where an error happened in words; built for production, as a link ending in its code, where
// `#runtime-0` is a setup function and `#runtime-1` a render function. Anywhere else (an action, a watcher) nothing
// stopped drawing.
export const stoppedDrawing = (info: string): boolean => /^(?:setup|render) function$|#runtime-[01]$/.test(info)
