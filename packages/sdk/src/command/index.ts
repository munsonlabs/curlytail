import { parseArgs } from 'node:util'
import { describeKit } from '../checks/describe'
import { withKit } from './kit'
import { backupStudio, importStudio, restoreStudio } from './studios'
import { commandHelp, help, isCommand } from './help'
import { Mistyped } from './mistyped'
import { migrate, validate } from './widgets'

export { type Imported, importLibraries } from './import'

export interface Running {
  cwd?: string
  out?: (line: string) => void
  err?: (line: string) => void
  // What the icon sets' lists are fetched with.
  fetch?: typeof fetch
  // Where `import`, `backup` and `restore` read a studio's login.
  env?: Record<string, string | undefined>
  // Whether the help is in colour: by default, only when it's printed to a terminal that shows colour.
  colour?: boolean
}

const HELP = ['--help', '-h']

const asJson = (value: unknown) => JSON.stringify(value, null, 2)

async function kitCommand(command: string, args: string[], { cwd, out, fetch: fetchFile }: Required<Pick<Running, 'cwd' | 'out'>> & Running) {
  const { values, positionals } = parseArgs({
    args,
    options: { kit: { type: 'string' }, config: { type: 'string' } },
    allowPositionals: true,
    strict: true,
  })
  return withKit({ cwd, ...values }, (loaded) => {
    if (command === 'validate') return validate(positionals, loaded, { cwd, out, fetch: fetchFile })
    if (command === 'migrate') return migrate(positionals, loaded, { cwd, out })
    out(asJson(command === 'describe' ? describeKit(loaded.kit) : loaded.samples))
    return 0
  })
}

// The help, when it's asked for: every command's, or one command's.
function helpAsked([command, ...args]: string[], colour: boolean): string | undefined {
  if (command === 'help' && isCommand(args[0])) return commandHelp(args[0], colour)
  if (command === undefined || command === 'help' || HELP.includes(command)) return help(colour)
  if (isCommand(command) && args.some((arg) => HELP.includes(arg))) return commandHelp(command, colour)
}

// The `curlytail` command's run: what it prints goes to `out` and `err`, and it answers the exit code.
export async function run(argv: string[], running: Running = {}): Promise<number> {
  const { cwd = process.cwd(), out = console.log, err = console.error, env = process.env } = running
  const colour = running.colour ?? (!running.out && process.stdout.isTTY && process.stdout.hasColors())
  const asked = helpAsked(argv, colour)
  if (asked) {
    out(asked)
    return 0
  }
  const [command, ...args] = argv
  if (!isCommand(command)) {
    err(`There's no command "${argv[0]}".`)
    out(help(colour))
    return 1
  }
  try {
    if (command === 'import') return await importStudio(args, { out, env, cwd })
    if (command === 'backup') return await backupStudio(args, { out, env, cwd })
    if (command === 'restore') return await restoreStudio(args, { out, env, cwd })
    return await kitCommand(command, args, { ...running, cwd, out })
  } catch (error) {
    if (!(error instanceof Mistyped) && !((error as NodeJS.ErrnoException).code ?? '').startsWith('ERR_PARSE_ARGS')) throw error
    err((error as Error).message)
    return 1
  }
}
