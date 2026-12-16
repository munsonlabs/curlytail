export const fileEnding = (name: string | undefined) => /\.([a-z0-9]+)$/i.exec(name ?? '')?.[1].toLowerCase() ?? ''
