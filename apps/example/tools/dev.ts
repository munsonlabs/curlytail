#!/usr/bin/env node
// `npm run dev:example`: the studio's API, the studio, the example app, its admin and its sign-in, each a dev server,
// and the Curlytail AI beside them.
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'

const API = 'http://localhost:5198'
const STUDIO = 'http://localhost:5197'
const APP = 'http://localhost:5320'
const ADMIN = 'http://localhost:5330'
// The example's sign-in, a stand-in provider whose page takes any email (apps/example/sign-in).
const SIGN_IN = 'http://localhost:5340'
const AI_PORT = '4317'

const ON_THIS_MACHINE = {
  // Offered to a new library as its app.
  CURLYTAIL_APP: `${APP}/curlytail`,
  // The API answers the studio's page and the admin's, and lets in only the provider's tokens for it.
  STUDIO_ORIGINS: `${STUDIO},${ADMIN}`,
  OIDC_ISSUER: SIGN_IN,
  OIDC_AUDIENCE: `${API}/api`,
  // The studio's page signs in with the same provider, as a client of its own.
  STUDIO_OIDC_ISSUER: SIGN_IN,
  STUDIO_OIDC_CLIENT_ID: 'curlytail-studio',
  STUDIO_OIDC_AUDIENCE: `${API}/api`,
  // The Curlytail AI, which the studio's dev server names to its page to connect to (`/local-ai.json`). Its token is
  // new each run and held only by these processes, never written to a file.
  CURLYTAIL_AI_URL: `http://127.0.0.1:${AI_PORT}`,
  CURLYTAIL_AI_TOKEN: randomBytes(24).toString('base64url'),
}
const env = { ...ON_THIS_MACHINE, ...process.env }

const servers = ['example-sign-in', 'api-app', 'studio-app', 'example-app', 'example-admin'].flatMap((name) => ['--filter', name])
const loop = spawn('npx', ['vp', 'run', ...servers, '--parallel', '--log', 'labeled', 'dev'], { stdio: 'inherit', env })

// On your own login, as someone using a studio runs it: answering the studio's pages, and building for its API with the
// example app, reading its feeds here.
const ai = spawn(
  'npx',
  ['curlytail-ai', 'serve', '--origin', STUDIO, '--studio', API, '--app', env.CURLYTAIL_APP, '--on-this-machine', '--port', AI_PORT],
  { stdio: 'inherit', env },
)

process.on('SIGINT', () => (loop.kill('SIGINT'), ai.kill('SIGINT')))
loop.on('exit', (code) => (ai.kill(), process.exit(code ?? 0)))
