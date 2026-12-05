import { expect, it } from 'vite-plus/test'
import { holdPage, pageHeld } from '@/utils/pageHold'

it('is held while anything holds it, and each lets go once', () => {
  expect(pageHeld.value).toBe(false)
  const saving = holdPage()
  const asking = holdPage()
  saving()
  saving()
  expect(pageHeld.value).toBe(true)
  asking()
  expect(pageHeld.value).toBe(false)
})
