/** A secret as given: the value itself, or a function reading it from a Worker's `env`, which comes with each request. */
export const settingIn = (setting, env) => (typeof setting === 'function' ? setting(env) : setting)
