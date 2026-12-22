// Loaded before a script, to run it as Node 22, and 24 before 24.16, do: `styleText` takes only a colour it names.
import { syncBuiltinESMExports } from 'node:module'
import util from 'node:util'

const { styleText } = util

util.styleText = ((format, text, options) => {
  for (const style of [format].flat())
    if (!(style in util.inspect.colors)) throw new TypeError(`This Node has no colour "${style}": it takes a name, such as green.`)
  return styleText(format, text, options)
}) as typeof styleText

syncBuiltinESMExports()
