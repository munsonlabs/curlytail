import { execFileSync, spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const COMPOSE = fileURLToPath(new URL('./compose.yaml', import.meta.url))
const ISSUER = 'http://localhost:8089/curlytail'

// The studio's page signs in with the provider, and its server lets in only what that provider signed for the API.
export const DEV_OIDC = {
  VITE_OIDC_ISSUER: ISSUER,
  VITE_OIDC_CLIENT_ID: 'curlytail-studio',
  VITE_OIDC_AUDIENCE: 'http://localhost:5197/api',
  OIDC_ISSUER: ISSUER,
  OIDC_AUDIENCE: 'http://localhost:5197/api',
}

const compose = (...args: string[]) => execFileSync('docker', ['compose', '-f', COMPOSE, ...args], { stdio: 'inherit' })

function dockerAnswers(): boolean {
  try {
    execFileSync('docker', ['info'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

if (!dockerAnswers()) {
  console.error('Docker isn’t running: start it, then run npm run dev:oidc again.')
  process.exit(1)
}

compose('up', '--detach', '--wait')
console.log(`The provider is at ${ISSUER}: sign in with any name, and claims such as {"email": "editor@example.com"}.`)
const loop = spawn('npx', ['vp', 'run', '--filter', 'studio-app', '--filter', 'stories-feed', '--parallel', '--log', 'labeled', 'dev'], {
  stdio: 'inherit',
  env: { ...process.env, ...DEV_OIDC },
})
process.on('SIGINT', () => loop.kill('SIGINT'))
loop.on('exit', (code) => {
  compose('down')
  process.exit(code ?? 0)
})
