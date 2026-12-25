import vue from '@vitejs/plugin-vue'
import { getLibEntries } from '../../utils/entries.ts'
import { inlineCss } from './inline-css.ts'

/** `vp pack`'s settings for the Vue package in `folder`. */
export function packFor(folder = process.cwd()) {
  return {
    minify: true,
    dts: { vue: true, compilerOptions: { removeComments: true } },
    entry: getLibEntries(folder),
    format: ['es'] as ['es'],
    plugins: [vue(), inlineCss()],
    deps: { neverBundle: ['vue'], alwaysBundle: (id: string) => id.endsWith('.css') },
    css: { minify: true },
    outputOptions: { comments: { jsdoc: false }, chunkFileNames: 'chunks/[name]-[hash].mjs' },
  }
}
