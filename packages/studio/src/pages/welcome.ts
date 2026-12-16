export const greetingAt = (hour: number) => (hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening')

export function welcomeFor({ heading, line }: { heading: string; line: string }, hour: number) {
  const greeting = greetingAt(hour)
  return {
    heading: heading ? heading.replaceAll('{greeting}', greeting) : greeting,
    line: line || 'Pick up where you left off, or start a library.',
  }
}
