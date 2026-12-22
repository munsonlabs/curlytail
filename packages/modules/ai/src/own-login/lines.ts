/** Reading what a command prints as it runs: whole lines, each one JSON. Claude's stream and Codex's are both this. */

/** A line as an event, or nothing when it isn't one. */
export function parseLine(line: string): unknown {
  try {
    return JSON.parse(line)
  } catch {
    return undefined
  }
}

/** Splits text arriving in chunks into whole lines, `onLine` for each: the stream's events are a line each. */
export function lineReader(onLine: (line: string) => void) {
  let rest = ''
  return {
    push(chunk: string) {
      const lines = (rest + chunk).split('\n')
      rest = lines.pop() ?? ''
      lines.forEach((line) => onLine(line))
    },
    end() {
      if (rest) onLine(rest)
    },
  }
}
