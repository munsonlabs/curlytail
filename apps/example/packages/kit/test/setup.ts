import { vi } from 'vite-plus/test'

const TIDES = 'https://tides.example.com/waterfront/today.json'

// An icon's SVG is fetched from its set's address, and the tides from theirs: answered here, so no test waits on the
// network. Any other address isn't found.
vi.stubGlobal('fetch', async (url: string) => {
  if (url === TIDES) return Response.json({ high: '07:12', low: '13:25' })
  if (url.includes('tides.example.com')) return new Response('', { status: 404 })
  return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"></svg>')
})
