import { defineComponent, h } from 'vue'
import SvgMark from './SvgMark.vue'

export function svgMark(svg: string, name = 'SvgMark') {
  return defineComponent({ name, setup: () => () => h(SvgMark, { svg }) })
}
