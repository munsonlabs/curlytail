// @vitest-environment node
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { bytesAsBase64, createClient } from '@curlytail/sdk/client'
import { run } from '@curlytail/sdk/command'
import { createHandler } from '../src/index'
import { tokenLock } from './tokenLock'
import { memoryStorage } from './memoryStorage'

// Made up for the test: each studio locked with one of its own.
const OLD_TOKEN = crypto.randomUUID()
const NEW_TOKEN = crypto.randomUUID()
const OLD = 'https://old.example.com'
const NEW = 'https://new.example.com'

const PNG = bytesAsBase64(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]))
const WOFF2 = bytesAsBase64(new Uint8Array([0x77, 0x4f, 0x46, 0x32, 4, 5, 6]))

const card = { version: 2, id: 'card', root: { id: 'root', type: 'Text' } }

const folders: string[] = []

afterEach(() => {
  vi.unstubAllGlobals()
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true })
})

// Two studios on one `fetch`, each answering its own address.
function twoStudios() {
  const studios = {
    [OLD]: { handler: createHandler({ auth: tokenLock(OLD_TOKEN) }), storage: memoryStorage() },
    [NEW]: { handler: createHandler({ auth: tokenLock(NEW_TOKEN) }), storage: memoryStorage() },
  }
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const { handler, storage } = studios[new URL(url).origin as keyof typeof studios]
    return (await handler.fetch(new Request(url, init), { storage }))!
  })
  return {
    old: createClient({ base: OLD, headers: { Authorization: `Bearer ${OLD_TOKEN}` } }),
    new: createClient({ base: NEW, headers: { Authorization: `Bearer ${NEW_TOKEN}` } }),
  }
}

function emptyFolder() {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-backup-'))
  folders.push(folder)
  return folder
}

async function curlytail(argv: string[], token: string) {
  const said: string[] = []
  const exitCode = await run(argv, { env: { CURLYTAIL_TOKEN: token }, out: (line) => said.push(line), err: (line) => said.push(line) })
  return { exitCode, said }
}

const backUp = (folder: string) => curlytail(['backup', OLD, folder], OLD_TOKEN)
const restore = (folder: string, ...flags: string[]) => curlytail(['restore', folder, NEW, ...flags], NEW_TOKEN)

async function backedUpNews(studio: ReturnType<typeof twoStudios>['old']) {
  await studio.createLibrary('news', 'News')
  await studio.saveDrafts('news', [card])
  await studio.saveLayouts('news', [{ version: 1, id: 'home', sections: [] }])
  await studio.saveTheme('news', { '--w-accent': '#07866b' })
  await studio.saveIcons('news', { base: 'lucide' })
  await studio.saveSamples('news', { list: [{ title: 'Rain' }] })
  await studio.saveDrafts('news.player', [{ ...card, id: 'clip' }])
  await studio.addImage('news', { name: 'Logo Big.png', data: PNG })
  await studio.addFont('news', { name: 'Serif-Bold.woff2', data: WOFF2 })
  await studio.saveFonts('news', { url: 'https://example.com/fonts.css' })
  const folder = emptyFolder()
  return { folder, ...(await backUp(folder)) }
}

describe('curlytail backup and restore', () => {
  it('backs up every library as files with a manifest of their hashes, and restores them to another studio', async () => {
    const studios = twoStudios()
    await studios.old.createLibrary('sport')
    const { folder, exitCode, said } = await backedUpNews(studios.old)
    expect(exitCode).toBe(0)
    expect(said).toEqual([
      'sport: nothing kept',
      'news: drafts, layouts, look, icons, samples, images, fonts, and its player',
      expect.stringMatching(/^Backed up 2 libraries into .*, with manifest\.json\. Releases/),
    ])

    const manifest = JSON.parse(readFileSync(join(folder, 'manifest.json'), 'utf8')) as Record<string, string>
    expect(Object.keys(manifest)).toEqual(expect.arrayContaining(['news/library.json', 'news/drafts.json', 'news/webviews/player/drafts.json']))
    for (const [path, hash] of Object.entries(manifest))
      expect(
        createHash('sha256')
          .update(readFileSync(join(folder, path)))
          .digest('hex'),
      ).toBe(hash)

    expect(await restore(folder)).toEqual({
      exitCode: 0,
      said: ['sport: nothing kept', expect.stringMatching(/^news: drafts/), `Restored 2 libraries from ${folder}.`],
    })
    expect((await studios.new.libraries()).map(({ id, name }) => [id, name])).toEqual([
      ['sport', 'sport'],
      ['news', 'News'],
    ])
    for (const part of ['drafts', 'layouts', 'theme', 'icons', 'samples', 'images', 'fonts'] as const)
      expect(await studios.new[part]('news')).toEqual(await studios.old[part]('news'))
    expect(await studios.new.drafts('news.player')).toEqual(await studios.old.drafts('news.player'))
  })

  it('backs up only into a new or empty folder', async () => {
    twoStudios()
    const folder = emptyFolder()
    writeFileSync(join(folder, 'notes.txt'), 'kept')
    expect(await backUp(folder)).toEqual({ exitCode: 1, said: [`${folder} has files in it already: back up into a new or empty folder.`] })
  })

  it('refuses a backup with a file changed or missing, or named outside it, before writing anything', async () => {
    const studios = twoStudios()
    const { folder } = await backedUpNews(studios.old)
    writeFileSync(join(folder, 'news', 'drafts.json'), JSON.stringify([{ ...card, id: 'changed' }]))
    rmSync(join(folder, 'news', 'theme.json'))
    const manifest = JSON.parse(readFileSync(join(folder, 'manifest.json'), 'utf8'))
    writeFileSync(join(folder, 'manifest.json'), JSON.stringify({ ...manifest, '../outside.json': 'a1' }))

    const { exitCode, said } = await restore(folder)
    expect(exitCode).toBe(1)
    expect(said).toEqual(
      expect.arrayContaining([
        "news/drafts.json has changed since it was backed up: its hash isn't the manifest's.",
        'news/theme.json is missing.',
        'manifest.json names ../outside.json, which is outside the backup.',
        `Restored nothing from ${folder}.`,
      ]),
    )
    expect(await studios.new.libraries()).toEqual([])
    expect(existsSync(join(folder, '..', 'outside.json'))).toBe(false)
  })

  it('refuses a library the studio has already, unless told to overwrite it, and says what it replaces', async () => {
    const studios = twoStudios()
    const { folder } = await backedUpNews(studios.old)
    await studios.new.createLibrary('news', 'Ours')
    await studios.new.saveDrafts('news', [{ ...card, id: 'ours' }])

    expect(await restore(folder)).toEqual({
      exitCode: 1,
      said: ['news: the studio has it already, so nothing was restored. Give --overwrite to replace it.', `Restored nothing from ${folder}.`],
    })
    expect(await studios.new.drafts('news')).toEqual([{ ...card, id: 'ours' }])

    const { exitCode, said } = await restore(folder, '--overwrite')
    expect(exitCode).toBe(0)
    expect(said[0]).toMatch(/^news: the studio has it already\. Its parts the backup holds are replaced \(drafts, layouts, look/)
    expect(await studios.new.drafts('news')).toEqual(await studios.old.drafts('news'))
  })

  it('needs the studio and the folder, and stops in a sentence when the studio refuses', async () => {
    twoStudios()
    expect((await curlytail(['backup', OLD], OLD_TOKEN)).exitCode).toBe(1)
    expect((await curlytail(['restore', emptyFolder(), 'not-a-studio'], NEW_TOKEN)).said).toEqual([
      "A studio is an http or https address: not-a-studio isn't one.",
    ])
    expect(await curlytail(['backup', OLD, emptyFolder()], NEW_TOKEN)).toMatchObject({ exitCode: 1, said: [expect.stringMatching(/^Stopped: /)] })
  })
})
