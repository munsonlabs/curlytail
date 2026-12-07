import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import type { AskClaudeOptions } from '../types'
import { lineReader, parseLine } from '../lines'
import { type ClaudeEvent, createProgress } from './claudeStream'

/**
 * Asks `claude -p` on the local login for `schema`'s structured output, without the local setup
 * (tools, MCP, skills, settings), from the temp folder so no CLAUDE.md comes along. `onProgress`, when given, hears
 * how far it's got as it goes (`claudeStream.ts`): thinking, then writing the answer, with what's written so far.
 */
export function askClaude<Answer = unknown>(
  { system, content, schema, model, effort, onProgress }: AskClaudeOptions,
  signal?: AbortSignal,
): Promise<Answer> {
  const args = [
    '-p',
    '--input-format',
    'stream-json',
    '--output-format',
    'stream-json',
    '--verbose',
    ...(onProgress ? ['--include-partial-messages'] : []),
    '--json-schema',
    JSON.stringify(schema),
    '--system-prompt',
    system,
    '--tools',
    '',
    '--strict-mcp-config',
    '--disable-slash-commands',
    '--setting-sources',
    '',
    '--no-session-persistence',
    '--model',
    model,
    '--effort',
    effort,
  ]
  return new Promise((resolve, reject) => {
    const child = spawn('claude', args, { cwd: tmpdir(), signal })
    // What hears the progress can't break the answer: a throw there is dropped.
    const heard = onProgress && createProgress(onProgress)
    const progress = (event: ClaudeEvent | undefined) => {
      try {
        heard?.(event)
      } catch {}
    }
    let result: ClaudeEvent | undefined
    let stderr = ''
    const lines = lineReader((line) => {
      const event = parseLine(line) as ClaudeEvent | undefined
      if (event?.type === 'result') result = event
      progress(event)
    })
    child.stdout.setEncoding('utf8').on('data', lines.push)
    child.stderr.on('data', (chunk) => (stderr += chunk))
    child.on('error', (error) => reject(new Error(`Couldn't run \`claude\`: ${error.message}`)))
    child.on('close', (code) => {
      lines.end()
      if (!result) return reject(new Error(stderr.trim() || `\`claude\` exited with ${code}`))
      if (result.is_error) return reject(new Error(result.result || 'Claude Code reported an error.'))
      resolve(result.structured_output as Answer)
    })
    // A child that's gone before it's read all it was asked (stopped, or one that failed to start) breaks the pipe: what
    // it did is heard as it closes, and an unheard error here would stop the whole process serving it.
    child.stdin.on('error', () => {})
    child.stdin.end(`${JSON.stringify({ type: 'user', message: { role: 'user', content } })}\n`)
  })
}
