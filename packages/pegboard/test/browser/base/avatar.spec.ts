import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import BaseAvatar from '@/components/base/BaseAvatar/BaseAvatar.vue'
import BaseAvatarGroup from '@/components/base/BaseAvatar/BaseAvatarGroup.vue'
import { mountInApp } from '../mount'

describe('BaseAvatar', () => {
  it('is an image named by its alt, its initials while there’s no picture', async () => {
    await mountInApp(() => h(BaseAvatar, { alt: 'Grace Brewster Hopper' }))
    await expect.element(page.getByRole('img', { name: 'Grace Brewster Hopper' })).toHaveTextContent('GH')
  })

  it('falls back to its initials when its picture fails', async () => {
    await mountInApp(() => h(BaseAvatar, { src: '/nowhere/missing.png', alt: 'Alan Turing' }))
    await expect.element(page.getByText('AT')).toBeVisible()
    await expect.element(page.getByRole('img', { name: 'Alan Turing' })).toHaveTextContent('AT')
  })

  it('without a name, is an icon a screen reader passes over', async () => {
    await mountInApp(() => h(BaseAvatar))
    await expect.element(page.getByRole('img')).not.toBeInTheDocument()
    expect(document.querySelector('.base-avatar svg')).not.toBeNull()
  })

  it('in a group, shows as many as it may and counts the rest', async () => {
    const people = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Barbara Liskov', 'Edsger Dijkstra'].map((alt) => ({ alt }))
    await mountInApp(() => h(BaseAvatarGroup, { items: people, max: 2 }))
    await expect.element(page.getByRole('img', { name: 'Alan Turing' })).toBeVisible()
    await expect.element(page.getByRole('img', { name: 'Grace Hopper' })).not.toBeInTheDocument()
    await expect.element(page.getByRole('img', { name: '3 more' })).toHaveTextContent('+3')
  })
})
