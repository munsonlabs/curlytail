import { defineCustomElement } from 'vue'
import Chart, { spec } from './Chart.ce.vue'

export const TAG = 'chart-vue'

// The page's own Vue, which its build asks for (sharedFromThePage): the element is an app of its own in its shadow.
if (globalThis.customElements && !customElements.get(TAG)) customElements.define(TAG, defineCustomElement(Chart))

export default { blocks: [{ ...spec, element: TAG }] }
