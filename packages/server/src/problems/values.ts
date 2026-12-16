export const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)

export const isWebAddress = (url: unknown): url is string => typeof url === 'string' && url.length <= 2000 && /^https?:\/\/\S+$/.test(url)

export const isSvg = (value: unknown): value is string => typeof value === 'string' && /^\s*<svg[\s>]/i.test(value)

export const fieldOf = (body: unknown, key: string): unknown => (isObject(body) ? body[key] : undefined)
