import type { AppContract } from '@curlytail/editor/host'

// The app service a module like builds gives, doing nothing but what a test gives it.
export const fakeAppService = (given: Partial<AppContract>): AppContract => ({
  load: async () => {},
  appOf: () => undefined,
  problemOf: () => undefined,
  offeredAddress: () => '',
  appAt: async () => undefined,
  problemAt: () => undefined,
  setAddress: async () => {},
  appsOf: () => ({ apps: [] }),
  pagesOf: () => undefined,
  ...given,
})
