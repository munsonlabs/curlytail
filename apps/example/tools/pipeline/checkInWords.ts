import type { checkInstall } from '@curlytail/studio/deploy'

// What `checkInstall` checked, and what's wrong, each a line: `against` names the install it was checked against.
export function checkInWords(found: Awaited<ReturnType<typeof checkInstall>>, against: string): { said: string[]; wrong: string[] } {
  if (found.problem !== undefined) return { said: [], wrong: [found.problem] }
  const said = [`${found.checked.length} live and preview releases checked against ${against}`]
  if (found.unread.length) said.push(`Couldn't read the app of ${found.unread.join(', ')}, so couldn't check them`)
  return { said, wrong: found.problems.flatMap((each) => each.problem ?? []) }
}
