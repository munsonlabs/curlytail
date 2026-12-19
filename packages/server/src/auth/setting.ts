import type { Env } from '../types/index'

// A Worker's settings come in each request's env, so what's built once (an auth, the Worker) is given how to read one there.
export type Setting = string | ((env: Env) => string | undefined)

export const settingIn = (setting: Setting, env: Env) => (typeof setting === 'function' ? setting(env) : setting)
