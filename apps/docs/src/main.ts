import '@curlytail/pegboard/style.css'
import { createWebHistory } from 'vue-router'
import { createSite } from './createSite'

const root = document.getElementById('app')!
// A built page arrives drawn, and is hydrated; the dev server's arrives empty, and is drawn.
const { app, router } = createSite(createWebHistory(), { ssr: root.childElementCount > 0 })
void router.isReady().then(() => app.mount(root))
