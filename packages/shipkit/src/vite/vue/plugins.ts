import vue from '@vitejs/plugin-vue'
import type { PluginOption } from 'vite-plus'
import { getFormattedVersion } from '../../utils/version.ts'

const gitVersion = getFormattedVersion()

export const plugins: PluginOption[] = [
  vue(),
  { name: 'shipkit-version-html', transformIndexHtml: (html: string) => html.replaceAll('VITE_GIT_VERSION', gitVersion) },
]
