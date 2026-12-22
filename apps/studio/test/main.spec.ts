import { describe, expect, it, vi } from 'vite-plus/test'

const studioJson = { api: 'https://api.example.com', oidc: { issuer: 'https://auth.example.com', clientId: 'studio' } }

// `/studio.json` answers, and the provider doesn't, as when its issuer is mistyped or it's down.
async function providerUnreachable(address: string) {
  if (address.endsWith('/studio.json')) return Response.json(studioJson)
  throw new TypeError('Failed to fetch')
}

describe('the studio’s page', () => {
  // It imports the whole studio first, which a busy CI runner can take most of the default five seconds to transform.
  it('says signing in couldn’t start, and what to check, when the provider doesn’t answer', async () => {
    document.body.innerHTML = '<div id="studio"></div>'
    vi.stubGlobal('fetch', providerUnreachable)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    // happy-dom has no `window.stop`, which oidc-client-ts calls as it prepares to leave the page.
    window.stop = () => {}

    await import('../src/main')

    const page = document.querySelector('#studio')!
    await vi.waitFor(() =>
      expect(page.textContent).toContain(
        'Signing in couldn’t start: https://auth.example.com didn’t answer with its OIDC settings (Failed to fetch)',
      ),
    )
    expect(page.textContent).toContain('Check that studio.json’s oidc.issuer is the provider’s issuer')
  }, 30_000)
})
