import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { keepingTemplate as keepingTemplateOnAServer } from '@curlytail/core/definitions'
import { copyFromTemplate, createPublication, fingerprint, templateUpdate, validateDefinition, withoutTemplate } from '@curlytail/core/editing'
import { keepingTemplate } from '@curlytail/core/definitions'
import { loadPublished } from '../fixtures'

const kit = createKit()

const card: Definition = {
  version: 2,
  id: 'card',
  name: 'Card',
  root: { id: 'go', type: 'Button', props: { label: 'Read', activeLabel: 'Reading' } },
}

const changed: Definition = { ...card, root: { ...card.root, props: { label: 'Read on', activeLabel: 'Reading' } } }

const edited = (copy: Definition): Definition => ({ ...copy, name: 'Our card' })

describe('a widget copied from its app’s template', () => {
  it('knows the template widget it came from, a fingerprint of it, and itself as it was copied as its base', () => {
    const copy = copyFromTemplate(card)
    expect(withoutTemplate(copy)).toEqual(card)
    expect(copy.template).toEqual({ id: 'card', fingerprint: fingerprint(card), base: card })
    expect(validateDefinition(kit, copy)).toEqual([])
  })

  it('keeps what it knows through a save and a load, as JSON', () => {
    const saved = JSON.parse(JSON.stringify([copyFromTemplate(card)])) as Definition[]
    expect(saved[0]!.template).toEqual(copyFromTemplate(card).template)
    expect(templateUpdate(saved[0]!, [changed])).toEqual({ gone: false, now: changed, edited: false })
  })

  it('is published with nothing of the template, so a reader’s app never gets it', async () => {
    const publication = createPublication(kit, [copyFromTemplate(card)])
    const published = Object.entries(publication.files).find(([file]) => file.startsWith('widgets/'))![1]
    expect(JSON.parse(published)).not.toHaveProperty('template')
    expect((await loadPublished(kit, publication)).widgets).toEqual([card])
  })

  it('has the same fingerprint with its keys in another order, and another for any change', () => {
    const reordered: Definition = {
      root: { props: { activeLabel: 'Reading', label: 'Read' }, type: 'Button', id: 'go' },
      name: 'Card',
      id: 'card',
      version: 2,
    }
    expect(fingerprint(reordered)).toBe(fingerprint(card))
    expect(fingerprint(changed)).not.toBe(fingerprint(card))
    expect(fingerprint(copyFromTemplate(card))).toBe(fingerprint(card))
  })

  it('says nothing while the template’s widget is as it was copied, nor for a widget not from the template', () => {
    expect(templateUpdate(copyFromTemplate(card), [card])).toBeUndefined()
    expect(templateUpdate(card, [changed])).toBeUndefined()
  })

  it('says the template has changed, and whether the copy has been edited since it was copied', () => {
    expect(templateUpdate(copyFromTemplate(card), [changed])).toEqual({ gone: false, now: changed, edited: false })
    expect(templateUpdate(edited(copyFromTemplate(card)), [changed])).toEqual({ gone: false, now: changed, edited: true })
  })

  it('reads a copy left as it was as unedited, whatever order its keys were saved in', () => {
    const copy = copyFromTemplate(card)
    const reordered: Definition = {
      template: copy.template,
      root: { type: 'Button', props: { activeLabel: 'Reading', label: 'Read' }, id: 'go' },
      version: 2,
      name: 'Card',
      id: 'card',
    }
    expect(templateUpdate(reordered, [changed])).toMatchObject({ edited: false })
  })

  it('says once that its template widget is gone', () => {
    expect(templateUpdate(copyFromTemplate(card), [])).toEqual({ gone: true })
  })

  it('is brought up to the template’s widget by copying it again, the new copy its base', () => {
    const updated = copyFromTemplate(changed)
    expect(withoutTemplate(updated)).toEqual(changed)
    expect(templateUpdate(updated, [changed])).toBeUndefined()
  })

  it('stays a copy when its live or an earlier version is put back in its place', () => {
    const copy = edited(copyFromTemplate(card))
    expect(keepingTemplate(copy, card)).toEqual({ ...card, template: copy.template })
    expect(keepingTemplate(card, changed)).toBe(changed)
    expect(keepingTemplate(undefined, changed)).toBe(changed)
    expect(keepingTemplateOnAServer).toBe(keepingTemplate)
  })

  it('names what’s wrong with a template it can’t read, and says nothing of it', () => {
    const broken = { ...card, template: { id: 'card' } } as unknown as Definition
    expect(validateDefinition(kit, broken)).toEqual([
      { message: '"template" is the template widget it was copied from: { "id", "fingerprint", "base" }' },
    ])
    expect(templateUpdate(broken, [changed])).toBeUndefined()
  })
})
