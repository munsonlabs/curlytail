import { vi } from 'vite-plus/test'

// An icon's SVG is fetched from its set's address: answered here, so no test waits on the network.
vi.stubGlobal('fetch', async () => new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"></svg>'))
