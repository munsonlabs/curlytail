import { parseAst } from 'vite'
import type { Shared } from './readShared'

interface Specifier {
  type: string
  local: { name: string }
  imported?: { name?: string; value?: string }
}

interface Statement {
  type: string
  start: number
  end: number
  source?: { value: unknown }
  specifiers?: Specifier[]
}

const MISSING = '__curlytailMissing'

// A name the page's module lacks fails where it's used, not as the entry loads: the rest of the entry still draws.
const MISSING_HELPER = `const ${MISSING} = (id, name) => {
  const fail = () => { throw new Error(\`[curlytail] The page's \${id} has no \${name}: this was built for another version of it.\`) };
  return new Proxy(fail, { get: fail, apply: fail, construct: fail });
};
`

const importedName = (specifier: Specifier) =>
  specifier.type === 'ImportDefaultSpecifier' ? 'default' : (specifier.imported?.name ?? specifier.imported?.value ?? '')

function binding(id: string, specifier: Specifier): string {
  const name = JSON.stringify(importedName(specifier))
  return `${name}: ${specifier.local.name} = ${MISSING}(${JSON.stringify(id)}, ${name})`
}

function lookup(statement: Statement, key: string): string {
  const id = String(statement.source!.value)
  const load = `await globalThis[${JSON.stringify(key)}].load(${JSON.stringify(id)})`
  const specifiers = statement.specifiers ?? []
  const namespace = specifiers.find((specifier) => specifier.type === 'ImportNamespaceSpecifier')
  const named = specifiers.filter((specifier) => specifier !== namespace)
  const lines = [
    namespace && `const ${namespace.local.name} = ${load};`,
    named.length > 0 && `const { ${named.map((specifier) => binding(id, specifier)).join(', ')} } = ${namespace ? namespace.local.name : load};`,
  ].filter(Boolean)
  return lines.length ? lines.join('\n') : `${load};`
}

// A built chunk's imports of a shared module, each made a lookup on the page by the names the bundler wrote for it.
export function lookupsOnThePage(code: string, { key, ids }: Shared): string | null {
  const imports = (parseAst(code).body as unknown as Statement[]).filter(
    (statement) => statement.type === 'ImportDeclaration' && ids.includes(String(statement.source?.value)),
  )
  if (imports.length === 0) return null
  let rewritten = code
  for (const statement of [...imports].reverse())
    rewritten = rewritten.slice(0, statement.start) + lookup(statement, key) + rewritten.slice(statement.end)
  return MISSING_HELPER + rewritten
}
