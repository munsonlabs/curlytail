import { styleText } from 'node:util'

type Style = 'bold' | 'cyan' | 'dim' | 'green'

type Paint = (style: Style, text: string) => string

interface Command {
  call: string
  summary: string
  about: string
  reads: 'kit' | 'studio'
}

// buildtools/brand/marks/curlytail.svg, as the deploy command draws it: a package can't import buildtools.
const MARK = `
           ⠿⣿⣦⡀
    ⢀⣠⣤⣤⣤⣄⡀ ⠈⠻⣿⣆
  ⢀⣼⣿⠟⠛⠛⠛⠿⣿⣷⣄ ⣿⣿
  ⢸⣿⣿     ⠈⢿⣿⣧⢹⡿
   ⠻⣿⣷⣤⣀⣀⣀⡀⢸⣿⣿ ⠁
 ⢄⡀ ⠈⠙⠛⠿⠿⠿⢃⣾⣿⡏
  ⠉⠳⣦⣤⣤⣤⣴⣾⣿⣿⠟
    ⠈⠻⣿⣿⠿⠟⠋
`

const COMMANDS: Record<string, Command> = {
  describe: {
    call: 'describe',
    summary: 'the kit as JSON: its blocks, sources, themes, tokens and icons',
    about: 'The kit as JSON: its blocks, sources, themes, tokens and icons.',
    reads: 'kit',
  },
  samples: {
    call: 'samples',
    summary: "the kit's samples, as JSON",
    about: "The kit's samples, as JSON.",
    reads: 'kit',
  },
  validate: {
    call: 'validate <file>…',
    summary: 'every problem with each widget, or "ok"; ends with 1 on an error',
    about: `Every problem with each widget, and each icon its set hasn't got, or "ok". Ends with 1 on any error.
A file is one widget, a list of them, or a library's { "widgets": [...] }. The files named are one library, so a
widget knows a component kept in another of them.`,
    reads: 'kit',
  },
  migrate: {
    call: 'migrate <file>…',
    summary: 'each widget brought up to the version a studio writes',
    about: `Each widget brought up to the version a studio writes and written back, saying what changed. A file already
up to date is left as it is.`,
    reads: 'kit',
  },
  import: {
    call: 'import <from> <to>',
    summary: 'every library of one studio copied to another',
    about: `Every library of one studio copied to another, with its webviews, images and fonts. A library the new studio
has, or has in its trash, is left as it is. Releases aren't copied: name each library's app in the new studio, then
publish it again. Each studio's login is its own, CURLYTAIL_FROM_… for the first and CURLYTAIL_TO_… for the second.`,
    reads: 'studio',
  },
  backup: {
    call: 'backup <studio> <folder>',
    summary: 'every library of a studio written into a new folder',
    about: `Every library of a studio written into a new or empty folder, with manifest.json, each file's sha-256.
Releases, and what other modules keep, aren't in it.`,
    reads: 'studio',
  },
  restore: {
    call: 'restore <folder> <studio> [--overwrite]',
    summary: 'a backup written to a studio, once every file matches',
    about: `A backup written to a studio once every file matches its manifest. A library the studio has is refused,
unless --overwrite; one in its trash is refused even so.`,
    reads: 'studio',
  },
}

const KIT_OPTIONS = [
  ['--kit <file>', "the kit: a module exporting `kit`, a kit as its default, or an app's studio entry"],
  ['--config <file>', "the app's Vite config, else the one Vite finds"],
]

const LOGIN = [
  ['CURLYTAIL_OIDC_ISSUER', "the provider the studio's people sign in with"],
  ['CURLYTAIL_CLIENT_ID, _CLIENT_SECRET', 'a client of that provider, for this command'],
  ['CURLYTAIL_OIDC_AUDIENCE', "the studio's API, if the provider wants it named"],
  ['CURLYTAIL_TOKEN', 'a token you have, in place of a client'],
]

const TWO_LOGINS = ['CURLYTAIL_FROM_…, CURLYTAIL_TO_…', "the same for import's two studios, each its own"]

const ROLES_NOTE = "With roles on, a login sees only the libraries shared with it: name its client in the API's OIDC_ADMINS to\nreach every one."

const painter =
  (colour: boolean): Paint =>
  (style, text) =>
    colour ? styleText(style, text, { validateStream: false }) : text

function section(paint: Paint, heading: string, rows: string[][]): string {
  const width = Math.max(...rows.map(([left]) => left!.length)) + 2
  return [paint('bold', heading), ...rows.map(([left, right]) => `  ${paint('cyan', left!.padEnd(width))}${right}`)].join('\n')
}

const rowsOf = (reads: Command['reads']) =>
  Object.values(COMMANDS)
    .filter((command) => command.reads === reads)
    .map((command) => [command.call, command.summary])

export const isCommand = (name: string | undefined): name is string => name !== undefined && Object.hasOwn(COMMANDS, name)

// `curlytail`, `curlytail help` or `curlytail --help`: every command.
export function help(colour: boolean): string {
  const paint = painter(colour)
  return [
    paint('green', MARK.trimEnd()),
    "Your app's kit described and checked, and a studio's libraries copied, backed up and restored.\nRun it in your app's folder: npx curlytail <command>. curlytail <command> --help says more about one.",
    section(paint, "Your app's kit", rowsOf('kit')),
    section(paint, "A studio's libraries", rowsOf('studio')),
    section(paint, 'Options', [...KIT_OPTIONS, ['-h, --help', 'this, or after a command, only its part']]),
    section(paint, "A studio's login, from the environment", [...LOGIN, TWO_LOGINS]),
    paint('dim', ROLES_NOTE),
  ].join('\n\n')
}

// `curlytail <command> --help`: only that command, and the options or login it reads.
export function commandHelp(name: string, colour: boolean): string {
  const paint = painter(colour)
  const { call, about, reads } = COMMANDS[name]!
  const login = name === 'import' ? [...LOGIN, TWO_LOGINS] : LOGIN
  const reading =
    reads === 'kit' ? [section(paint, 'Options', KIT_OPTIONS)] : [section(paint, 'Its login, from the environment', login), paint('dim', ROLES_NOTE)]
  return [paint('bold', `curlytail ${call}`), about, ...reading].join('\n\n')
}
