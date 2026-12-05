import '../../src/styles/index.css'
import { beforeEach } from 'vite-plus/test'
import { commands } from 'vite-plus/test/browser'

declare module 'vitest/browser' {
  interface BrowserCommands {
    releaseMouse: () => Promise<void>
  }
}

// The mouse is the browser's, shared by every test in it: a press an earlier one cut short (it failed or timed out
// mid-drag) would still be held, and WebKit then sends the next press no pointerdown.
beforeEach(() => commands.releaseMouse())
