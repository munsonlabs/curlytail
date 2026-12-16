import '@curlytail/pegboard/style.css'
import { beforeEach } from 'vite-plus/test'

// Where the panels are is remembered in this browser, so each test starts from none remembered.
beforeEach(() => localStorage.clear())
