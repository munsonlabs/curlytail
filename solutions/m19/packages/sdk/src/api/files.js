/** A file name's ending, lowercase, without its dot: `fileEnding('Logo.PNG')` is `png`. */
export const fileEnding = (name) => /\.([a-z0-9]+)$/i.exec(name ?? '')?.[1].toLowerCase() ?? ''
