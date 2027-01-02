export const DRAFTING = 'curlytail-drafting'

export const DRAFTING_STYLE = [
  `.${DRAFTING} [data-part] { position: relative; outline: 1px dashed #3b82f6; outline-offset: -1px; }`,
  `.${DRAFTING} [data-part]:hover { outline: 2px solid #3b82f6; outline-offset: -2px; }`,
  `.${DRAFTING} [data-part]:hover::after { content: attr(data-part); position: absolute; top: 0; left: 0; z-index: 1; padding: 1px 6px; border-radius: 0 0 4px 0; background: #3b82f6; color: #fff; font: 500 11px/1.4 system-ui, sans-serif; pointer-events: none; }`,
  `.${DRAFTING} .w-region.is-empty { display: flex; min-height: 3rem; border: 1px dashed #3b82f680; border-radius: 0.375rem; background: #3b82f60d; }`,
].join('\n')
