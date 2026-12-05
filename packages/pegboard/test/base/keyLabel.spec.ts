import { describe, expect, it } from 'vite-plus/test'
import { keyLabel } from '@/utils/keyLabel'

describe('keyLabel', () => {
  it('draws the keys that differ by platform as a Mac’s symbols, or words elsewhere', () => {
    expect(['meta', 'ctrl', 'alt'].map((key) => keyLabel(key, true))).toEqual(['⌘', '⌃', '⌥'])
    expect(['meta', 'ctrl', 'alt'].map((key) => keyLabel(key, false))).toEqual(['Ctrl', 'Ctrl', 'Alt'])
  })

  it('draws the others by their symbol, and a key it doesn’t know in capitals', () => {
    expect(['shift', 'enter', 'escape', 'arrowup', 'k', '?'].map((key) => keyLabel(key))).toEqual(['⇧', '↵', 'Esc', '↑', 'K', '?'])
  })
})
