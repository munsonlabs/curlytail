import { describe, expect, it } from 'vite-plus/test'
import { serverHeaders } from '@curlytail/sdk/login'

describe('what a script sends a locked server', () => {
  it('is nothing when the environment says nothing', () => {
    expect(serverHeaders({})).toEqual({})
  })

  it('is a bearer token from CURLYTAIL_TOKEN', () => {
    expect(serverHeaders({ CURLYTAIL_TOKEN: 's3cret' })).toEqual({ Authorization: 'Bearer s3cret' })
  })

  it('is the password from CURLYTAIL_PASSWORD, as the browser’s login box sends it', () => {
    const { Authorization } = serverHeaders({ CURLYTAIL_PASSWORD: 'a long one: with a colon' })
    expect(Authorization).toMatch(/^Basic /)
    expect(atob(Authorization.slice('Basic '.length))).toBe('curlytail:a long one: with a colon')
  })

  it('is an Access service token when both its halves are set, and nothing with one', () => {
    expect(serverHeaders({ CF_ACCESS_CLIENT_ID: 'id', CF_ACCESS_CLIENT_SECRET: 'secret' })).toEqual({
      'CF-Access-Client-Id': 'id',
      'CF-Access-Client-Secret': 'secret',
    })
    expect(serverHeaders({ CF_ACCESS_CLIENT_ID: 'id' })).toEqual({})
  })

  it('refuses a token and a password together, as a server is locked with one', () => {
    expect(() => serverHeaders({ CURLYTAIL_TOKEN: 't', CURLYTAIL_PASSWORD: 'p' })).toThrow(
      '[curlytail] Set CURLYTAIL_TOKEN or CURLYTAIL_PASSWORD, not both: a server is locked with one.',
    )
  })

  it('reads the process’s own environment when it’s given none', () => {
    process.env.CURLYTAIL_TOKEN = 'from-the-environment'
    try {
      expect(serverHeaders()).toEqual({ Authorization: 'Bearer from-the-environment' })
    } finally {
      delete process.env.CURLYTAIL_TOKEN
    }
  })
})
