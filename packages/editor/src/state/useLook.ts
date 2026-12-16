import { computed, ref } from 'vue'
import type { IconSet, Kit, TokenValues } from '@curlytail/core'
import { withVars } from '@curlytail/core/editing'
import { withIcons } from '@curlytail/core/icon'
import { useModel } from './useModel'

export type ThemeScope = 'library' | 'widget'

interface LookOf {
  kit: () => Kit
  vars: () => TokenValues | undefined
  icons: () => IconSet | undefined
  tell: { vars: (vars: TokenValues) => void; icons: (icons: IconSet) => void }
}

export function useLook({ kit, vars: givenVars, icons: givenIcons, tell }: LookOf) {
  const [vars, setVars] = useModel(() => givenVars() ?? {}, tell.vars)
  const [icons, setIcons] = useModel(() => givenIcons() ?? {}, tell.icons)
  const themeScope = ref<ThemeScope>('library')
  const lookKit = computed(() => withIcons(withVars(kit(), vars.value), icons.value))
  return { vars, setVars, icons, setIcons, themeScope, lookKit }
}
