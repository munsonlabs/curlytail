export const greetingAt = (hour: number) => (hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening')

export const welcomeAt = (hour: number) => ({ heading: greetingAt(hour), line: 'Pick up where you left off, or start a library.' })
