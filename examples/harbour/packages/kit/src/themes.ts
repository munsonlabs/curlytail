import { defineTheme } from '@curlytail/core'

const shared = {
  'font-heading': 'Georgia, "Times New Roman", serif',
  'card-radius': 'var(--w-radius-sm)',
  'card-shadow': 'var(--w-shadow-none)',
  'card-border': '1px solid var(--w-border)',
  'title-weight': '700',
}

export const heraldTheme = defineTheme({
  id: 'herald',
  label: 'Herald',
  dark: 'herald-dark',
  values: {
    ...shared,
    bg: '#fbfaf7',
    surface: '#ffffff',
    text: '#122033',
    muted: '#5b6576',
    accent: '#0e6e78',
    'accent-contrast': '#ffffff',
    border: '#e4e0d6',
    alert: '#b8232b',
    'alert-contrast': '#ffffff',
  },
})

export const heraldDarkTheme = defineTheme({
  id: 'herald-dark',
  label: 'Herald, dark',
  scheme: 'dark',
  values: {
    ...shared,
    bg: '#0d1520',
    surface: '#142030',
    text: '#eef1f5',
    muted: '#9aa6b8',
    accent: '#5cc4cc',
    'accent-contrast': '#062027',
    border: '#26354b',
    alert: '#ff7a7a',
    'alert-contrast': '#2a0608',
  },
})
