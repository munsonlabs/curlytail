export function missingApp({ problem, follows }: { problem?: string; follows: boolean }): { title: string; description: string } {
  if (problem)
    return {
      title: 'Its app couldn’t be loaded',
      description: `${problem}${follows ? ' This opens on its own once it’s installed there.' : ''}`,
    }
  return {
    title: 'This library names no app',
    description: 'Say where its app is installed: the address its app.json is at. The library opens with that app’s kit and samples.',
  }
}
