import type { ExtensionManifest } from '../types'

export const MOST_EXTENSIONS = 8

export const MAX_EXTENSION_BYTES = 5 * 1024 * 1024

export const MOST_EXTENSION_FILES = 200

export const EXTENSION_MANIFEST = 'extension.json'

// A kept copy's folder: what it's called, then a fingerprint of what's in it (`chart.4f2a91c0d3ab`).
const EXTENSION_ID = /^[a-z0-9][a-z0-9-]{0,62}\.[a-f0-9]{8,64}$/

// No part starts with a dot, so nothing climbs out of the folder.
const EXTENSION_PATH = /^(?:[\w-][\w.-]*\/)*[\w-][\w.-]*$/

// What a page loads, and nothing that runs anywhere else.
const EXTENSION_FILE_TYPES: Readonly<Record<string, string>> = {
  js: 'text/javascript',
  mjs: 'text/javascript',
  css: 'text/css',
  map: 'application/json',
  json: 'application/json',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ttf: 'font/ttf',
  otf: 'font/otf',
}

export const isExtensionPath = (path: unknown): path is string => typeof path === 'string' && EXTENSION_PATH.test(path)

export const extensionFileType = (path: unknown): string | undefined =>
  isExtensionPath(path) ? EXTENSION_FILE_TYPES[path.split('.').pop()!.toLowerCase()] : undefined

const THIS_MACHINE = new Set(['localhost', '127.0.0.1', '[::1]'])

// Over http only while it's being made, on this machine.
export function isExtensionAddress(value: unknown): value is string {
  if (typeof value !== 'string' || !URL.canParse(value)) return false
  const { protocol, hostname } = new URL(value)
  return protocol === 'https:' || (protocol === 'http:' && THIS_MACHINE.has(hostname))
}

export const isExtensionId = (value: unknown): value is string => typeof value === 'string' && EXTENSION_ID.test(value)

const isKeptCopy = (value: string): boolean => value.startsWith('extensions/') && isExtensionId(value.slice('extensions/'.length, -1))

// A dev server's module, loaded as it is while an extension's being made: a dev link, never kept.
export const isModuleAddress = (value: unknown): value is string => isExtensionAddress(value) && /\.(?:m?js|ts)$/.test(new URL(value).pathname)

// What a kept copy is called, from its file's name or its folder's: lowercase letters, digits and dashes.
export function extensionName(value: unknown): string {
  const slug = (typeof value === 'string' ? value : '')
    .replace(/\.(?:zip|m?js|ts)$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 62)
    .replace(/-+$/, '')
  return slug || 'extension'
}

export const isExtension = (value: unknown): value is string =>
  typeof value === 'string' && value.endsWith('/') && (isKeptCopy(value) || isExtensionAddress(value))

export const extensionsOf = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter(isExtension))].slice(0, MOST_EXTENSIONS) : []

const isModulePath = (path: unknown): path is string => isExtensionPath(path) && /\.m?js$/.test(path)

const isStylesPath = (path: unknown): path is string => isExtensionPath(path) && path.endsWith('.css')

export function manifestOf(value: unknown): ExtensionManifest | undefined {
  const { entry, styles } = (typeof value === 'object' && value !== null ? value : {}) as Partial<Record<keyof ExtensionManifest, unknown>>
  if (!isModulePath(entry)) return undefined
  return { entry, styles: Array.isArray(styles) ? styles.filter(isStylesPath) : [] }
}
