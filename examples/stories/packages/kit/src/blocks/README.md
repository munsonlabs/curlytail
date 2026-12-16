# kit/src/blocks

The kit's own blocks, beside Curlytail's built-in ones; `index.ts` makes each with `defineBlock`, its spec and
component checked as the kit is made. `Quote.vue` (a Pull quote, under Stories, where an editor offers blocks) draws a quote's `words` and who said them (`by`), on a surface as a
`Box` is, from the same `--w-box-` tokens, its words as big as its own token, `quote-size`, says (a title's, unless a
theme says otherwise). Its `words` were once `text`, and say so (`renamedFrom: 'text'`): a widget published before the
rename, still saying `text`, is read under the new name wherever it's drawn or checked.
