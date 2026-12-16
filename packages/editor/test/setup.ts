import { beforeEach } from 'vite-plus/test'

// Where the panels are, and which are open, is remembered in this browser, so each test starts from none remembered.
beforeEach(() => localStorage.clear())
