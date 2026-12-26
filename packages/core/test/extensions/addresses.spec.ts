// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import {
  extensionFileType,
  extensionName,
  extensionsOf,
  isExtensionAddress,
  isExtensionId,
  isModuleAddress,
  manifestOf,
} from '@curlytail/core/extensions'
import { isExtension } from '../../src/extensions/addresses'

const CHART = 'https://blocks.example.com/chart/'

describe('kit extensions', () => {
  it('are at an https address, or http on this machine while one is made', () => {
    expect(isExtensionAddress(CHART)).toBe(true)
    expect(isExtensionAddress('http://localhost:5210/chart/')).toBe(true)
    expect(isExtensionAddress('http://blocks.example.com/chart/')).toBe(false)
    expect(isExtensionAddress('chart.js')).toBe(false)
  })

  it("are named by a folder's address, or a kept copy's beside what the library publishes, each once and a few at most", () => {
    expect(isExtension('extensions/chart.4f2a91c0d3ab/')).toBe(true)
    expect(isExtension('extensions/chart.4f2a91c0d3ab')).toBe(false)
    expect(isExtension('extensions/../')).toBe(false)
    expect(isExtension('extensions/chart/')).toBe(false)
    expect(extensionsOf([CHART, CHART, 'ftp://x.example.com/', 'https://x.example.com/chart.js', 3])).toEqual([CHART])
    expect(extensionsOf(Array.from({ length: 20 }, (_, at) => `https://x.example.com/${at}/`))).toHaveLength(8)
    expect(extensionsOf(undefined)).toEqual([])
  })

  it('are files a page loads, its manifest naming its module and its stylesheets inside its folder', () => {
    expect(extensionFileType('assets/font.woff2')).toBe('font/woff2')
    expect(extensionFileType('../index.json')).toBeUndefined()
    expect(extensionFileType('serve.php')).toBeUndefined()
    expect(manifestOf({ entry: 'index.js', styles: ['a.css', '../b.css', 'c.js'] })).toEqual({ entry: 'index.js', styles: ['a.css'] })
    expect(manifestOf({ entry: '../index.js' })).toBeUndefined()
    expect(manifestOf({ entry: 'index.css' })).toBeUndefined()
    expect(manifestOf(null)).toBeUndefined()
  })

  it('are kept under a name for what they are and a fingerprint of what’s in them, or linked to a dev server’s module', () => {
    expect([extensionName('Chart Blocks.zip'), extensionName('chart.mjs'), extensionName('…'), extensionName(undefined)]).toEqual([
      'chart-blocks',
      'chart',
      'extension',
      'extension',
    ])
    expect([isExtensionId('chart-blocks.4f2a91c0d3ab'), isExtensionId('chart'), isExtensionId('../chart.4f2a91c0d3ab')]).toEqual([true, false, false])
    expect(isModuleAddress('http://localhost:5211/src/index.ts')).toBe(true)
    expect(isModuleAddress('https://blocks.example.com/chart.js')).toBe(true)
    expect(isModuleAddress('https://blocks.example.com/chart.zip')).toBe(false)
    expect(isModuleAddress('http://blocks.example.com/chart.js')).toBe(false)
  })
})
