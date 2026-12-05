import { h, shallowRef, type App, type Plugin, type VNode } from 'vue'
import { render } from 'vitest-browser-vue'
import BaseApp from '@/components/base/BaseApp/BaseApp.vue'

/** Draws `view` (a render function) as an app would: inside `BaseApp` (given `app`), which its tooltips and toasts need. */
export function mountInApp(view: () => VNode | VNode[], plugins: Plugin[] = [], app: Record<string, unknown> = {}) {
  return render({ render: () => h(BaseApp, app, view) }, { global: { plugins } })
}

/**
 * A stand-in for an app's vue-router, installed as `$router` is: its routes by name (`#/settings` for
 * `{ name: 'settings' }`), the page on `current`, and `push` saying where it was sent.
 */
export function stubRouter(push: (to: unknown) => void, current = 'home'): Plugin {
  const records = new Map<string, object>()
  const recordOf = (name: string) => records.get(name) ?? records.set(name, { name }).get(name)!
  const routeOf = (name: string) => ({ href: `#/${name}`, params: {}, matched: [recordOf(name)] })
  return {
    install(app: App) {
      app.config.globalProperties.$router = {
        resolve: (to: { name: string }) => routeOf(to.name),
        push,
        currentRoute: shallowRef(routeOf(current)),
      }
    },
  }
}
