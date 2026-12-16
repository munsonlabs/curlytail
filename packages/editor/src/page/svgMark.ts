import { defineComponent, h, ref } from 'vue'
import { cleanSvg } from '@curlytail/core/icon'

export function svgMark(svg: string, name = 'SvgMark') {
  return defineComponent({
    name,
    setup() {
      const cleaned = ref('')
      void cleanSvg(svg).then((markup) => (cleaned.value = markup ?? ''))
      return () => h('span', { class: 'app-svg-mark', 'aria-hidden': 'true', innerHTML: cleaned.value })
    },
  })
}
