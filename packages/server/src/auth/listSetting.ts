import type { Settings } from '../types/index'
import { type Setting, settingIn } from './setting'

// A list is its items, or a setting of them separated by commas.
export type ListSetting = string[] | Setting

export const listIn = (list: ListSetting | undefined, env: Settings): string[] =>
  (Array.isArray(list) ? list : (settingIn(list ?? '', env) ?? '').split(',')).map((item) => item.trim().toLowerCase()).filter(Boolean)
