#!/usr/bin/env node
// `npm run dev:example`: the studio's API, the studio, the feed and the newsroom, each a dev server, every one signed
// in through the newsroom's stand-in provider. A setting already in the environment (`npm run dev:oidc`'s) is kept.
import { spawn } from 'node:child_process'

const API = 'http://localhost:5198'
const STUDIO = 'http://localhost:5197'
const FEED = 'http://localhost:5320'
const NEWSROOM = 'http://localhost:5330'
const STAND_IN = `${NEWSROOM}/oidc`

const ON_THIS_MACHINE = {
  // Offered to a new library as its app.
  CURLYTAIL_APP: `${FEED}/curlytail`,
  // The API answers the studio's page and the newsroom's, and lets in only the provider's tokens for it.
  STUDIO_ORIGINS: `${STUDIO},${NEWSROOM}`,
  OIDC_ISSUER: STAND_IN,
  OIDC_AUDIENCE: `${API}/api`,
  // The studio's page signs in with the same provider, as a client of its own.
  STUDIO_OIDC_ISSUER: STAND_IN,
  STUDIO_OIDC_CLIENT_ID: 'curlytail-studio',
  STUDIO_OIDC_AUDIENCE: `${API}/api`,
}

const servers = ['api-app', 'studio-app', 'example-feed', 'example-newsroom'].flatMap((name) => ['--filter', name])
const loop = spawn('npx', ['vp', 'run', ...servers, '--parallel', '--log', 'labeled', 'dev'], {
  stdio: 'inherit',
  env: { ...ON_THIS_MACHINE, ...process.env },
})
process.on('SIGINT', () => loop.kill('SIGINT'))
loop.on('exit', (code) => process.exit(code ?? 0))
