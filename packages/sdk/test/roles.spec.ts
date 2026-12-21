import { describe, expect, it } from 'vite-plus/test'
import { PATHS, SERVER_ROUTES, highestRole, roleAtLeast, roleRefusal, routeFor } from '@curlytail/sdk/api'

describe('the roles', () => {
  it('each do what the one before does, and more', () => {
    expect(roleAtLeast('publisher', 'editor')).toBe(true)
    expect(roleAtLeast('editor', 'editor')).toBe(true)
    expect(roleAtLeast('viewer', 'editor')).toBe(false)
    expect(roleAtLeast(undefined, 'viewer')).toBe(false)
    expect(highestRole(['viewer', undefined, 'publisher', 'editor'])).toBe('publisher')
    expect(highestRole([])).toBeUndefined()
  })

  it('say who can do what’s refused, and what the person is, where', () => {
    expect(roleRefusal('editor', 'viewer')).toBe('Only an editor or a publisher can do this: you’re a viewer.')
    expect(roleRefusal('publisher', 'editor', 'of News')).toBe('Only a publisher can do this: you’re an editor of News.')
    expect(roleRefusal('publisher')).toBe('Only a publisher can do this.')
  })

  it('are said for every route behind the sign-in, and none of what’s published', () => {
    for (const group of SERVER_ROUTES)
      for (const route of group.routes) expect(route.role === undefined, `${route.method} ${route.path}`).toBe(!!group.open)
  })
})

describe('the route a call goes to', () => {
  it('is found as the table names it, or as the call is made', () => {
    expect(routeFor(SERVER_ROUTES, 'PUT /api/libraries/:library/layouts')).toMatchObject({ path: PATHS.layouts, role: 'editor' })
    expect(routeFor(SERVER_ROUTES, 'PUT /api/libraries/news/layouts')).toMatchObject({ path: PATHS.layouts, role: 'editor' })
    expect(routeFor(SERVER_ROUTES, 'DELETE /api/libraries/news')).toMatchObject({ path: PATHS.library, role: 'publisher' })
    expect(routeFor(SERVER_ROUTES, 'GET /api/libraries/summary?fresh')).toMatchObject({ path: PATHS.librarySummaries })
    expect(routeFor(SERVER_ROUTES, 'GET /published/news/stories/index.json')).toMatchObject({ path: PATHS.published })
  })

  it('is nothing for a call no route answers', () => {
    expect(routeFor(SERVER_ROUTES, 'PATCH /api/libraries/news/layouts')).toBeUndefined()
    expect(routeFor(SERVER_ROUTES, 'PUT /api/libraries/news/layouts/front')).toBeUndefined()
    expect(routeFor(SERVER_ROUTES, 'PUT /api/libraries//layouts')).toBeUndefined()
  })
})
