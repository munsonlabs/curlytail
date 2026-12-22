import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { lineReader, parseLine } from '../lines'
import type { AskCodexOptions, Content, ImageBlock, JsonSchema } from '../types'
import { type CodexEvent, codexFailure, createCodexProgress } from './codexStream'
import { strictSchema, withoutNulls } from './strictSchema'

type Base64Image = Extract<ImageBlock['source'], { type: 'base64' }>

/**
 * `askClaude`'s twin on OpenAI's Codex: asks `codex exec` on the local ChatGPT login for an answer held to `schema`,
 * with no user config, rules or saved session, run in a folder of its own. Its sandbox is read-only: it can change
 * nothing on this machine, though it can read what this user can. Its own instructions (Codex has no way to replace
 * them) come before `system`. A schema strict mode can say goes as `--output-schema`; one it can't (an open map) is
 * given in the prompt, and the reply parsed as JSON: what asked should check it, as it would any answer.
 */
export function askCodex<Answer = unknown>(
  { system, content, schema, model, effort, onProgress }: AskCodexOptions,
  signal?: AbortSignal,
): Promise<Answer> {
  const folder = mkdtempSync(join(tmpdir(), 'curlytail-codex-'))
  const strict = strictSchema(schema)
  const { text, images } = splitContent(content)
  const pictures = images.map((image, at) => writeIn(folder, `picture-${at}.${extensionOf(image.media_type)}`, Buffer.from(image.data, 'base64')))
  const answerFile = join(folder, 'answer.txt')
  const args = [
    'exec',
    '-',
    '--json',
    '--ephemeral',
    '--skip-git-repo-check',
    '--ignore-user-config',
    '--ignore-rules',
    '--sandbox',
    'read-only',
    '-c',
    'approval_policy="never"',
    '--cd',
    folder,
    '--output-last-message',
    answerFile,
    ...(model ? ['--model', model] : []),
    ...(effort ? ['-c', `model_reasoning_effort="${codexEffort(effort)}"`] : []),
    ...(strict ? ['--output-schema', writeIn(folder, 'schema.json', JSON.stringify(strict))] : []),
    ...pictures.flatMap((file) => ['--image', file]),
  ]
  return new Promise((resolve, reject) => {
    const child = spawn('codex', args, { cwd: folder, signal })
    const heard = onProgress && createCodexProgress(onProgress)
    let failure: string | undefined
    let stderr = ''
    const lines = lineReader((line) => {
      const event = parseLine(line) as CodexEvent | undefined
      failure ??= codexFailure(event)
      // What hears the progress can't break the answer: a throw there is dropped.
      try {
        heard?.(event)
      } catch {}
    })
    child.stdout.setEncoding('utf8').on('data', lines.push)
    child.stderr.on('data', (chunk) => (stderr += chunk))
    const done = (settle: () => void) => {
      rmSync(folder, { recursive: true, force: true })
      settle()
    }
    child.on('error', (error) => done(() => reject(new Error(`Couldn't run \`codex\`: ${error.message}`))))
    child.on('close', (code) => {
      lines.end()
      let reply: string | undefined
      try {
        reply = readFileSync(answerFile, 'utf8')
      } catch {}
      if (failure || !reply) return done(() => reject(new Error(failure ?? (stderr.trim() || `\`codex\` exited with ${code}`))))
      try {
        const answer = parseReply(reply)
        done(() => resolve((strict ? withoutNulls(answer) : answer) as Answer))
      } catch {
        done(() => reject(new Error('Codex answered with something that isn’t JSON.')))
      }
    })
    // A child that's gone before it's read all it was asked (stopped, or one that failed to start) breaks the pipe: what
    // it did is heard as it closes, and an unheard error here would stop the whole process serving it.
    child.stdin.on('error', () => {})
    child.stdin.end(promptFor({ system, text, schema, strict }))
  })
}

/** What `promptFor` puts together. */
interface PromptParts {
  system: string
  text: string
  schema: JsonSchema
  strict: JsonSchema | undefined
}

/** What Codex reads: the instructions, the request, and the schema in words when `--output-schema` can't hold it. */
export function promptFor({ system, text, schema, strict }: PromptParts) {
  const parts = [`<instructions>\n${system}\n</instructions>`, text]
  if (!strict)
    parts.push(
      `Answer with one JSON value and nothing else (no prose, no code fence), matching this JSON Schema:\n<schema>\n${JSON.stringify(schema)}\n</schema>`,
    )
  parts.push('Everything you need is above: answer from it, without running commands or opening files.')
  return parts.filter(Boolean).join('\n\n')
}

/** The reply as JSON: the value it holds, from its first `{` or `[` to its last `}` or `]`, so a fence round it is no matter. */
export function parseReply(reply: string): unknown {
  const start = reply.search(/[[{]/)
  const end = Math.max(reply.lastIndexOf('}'), reply.lastIndexOf(']'))
  return JSON.parse(reply.slice(start, end + 1))
}

/** `content` (a string, or message content blocks) as its text and its pictures. */
function splitContent(content: Content): { text: string; images: Base64Image[] } {
  if (typeof content === 'string') return { text: content, images: [] }
  const blocks = content ?? []
  return {
    text: blocks
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n\n'),
    images: blocks.filter((block) => block.type === 'image').flatMap((block) => (block.source?.type === 'base64' ? [block.source] : [])),
  }
}

/** How hard Codex thinks, from Claude's words for it: Codex's goes no higher than `xhigh`. */
const codexEffort = (effort: string) => (effort === 'max' ? 'xhigh' : effort)

const extensionOf = (mediaType = '') => mediaType.split('/')[1]?.replace('jpeg', 'jpg') || 'png'

function writeIn(folder: string, name: string, data: string | Buffer) {
  const file = join(folder, name)
  writeFileSync(file, data)
  return file
}
