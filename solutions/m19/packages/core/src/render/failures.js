/**
 * Whether an error Vue caught stopped a component drawing, by the `info` it says with it: in development, where in
 * words (`setup function`, `render function`); built for production, a link ending in its code, `#runtime-0` a setup
 * function and `#runtime-1` a render function. Anywhere else (an action, a watcher) nothing stopped drawing.
 */
export const stoppedDrawing = (info) => /^(?:setup|render) function$|#runtime-[01]$/.test(info)
