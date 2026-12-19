import { type InjectionKey, inject } from 'vue'
import type { Session } from '../types'

export const SESSION: InjectionKey<Session | undefined> = Symbol('curlytail-session')

export const useSession = () => inject(SESSION, undefined)
