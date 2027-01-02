import { type InjectionKey, inject } from 'vue'
import type { AdminSignIn } from './signIn'

// What every page reads: the studio's API, and who's signed in.
export interface Admin {
  api: string
  signIn: AdminSignIn
}

export const ADMIN: InjectionKey<Admin> = Symbol('admin')

export function useAdmin(): Admin {
  const admin = inject(ADMIN)
  if (!admin) throw new Error('[admin] A page is drawn outside the admin: mount it with main.ts.')
  return admin
}
