import type { Settings } from '../types/index'

// A Worker's settings come in each request's env, so a lock built once is given how to read one there.
export type Setting = string | ((env: Settings) => string | undefined)

export const settingIn = (setting: Setting, env: Settings) => (typeof setting === 'function' ? setting(env) : setting)
