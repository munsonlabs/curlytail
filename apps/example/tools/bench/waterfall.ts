import type { Request } from './measures.ts'
import type { Probed } from './probe.ts'

const ms = (time: number) => `${Math.round(time)}`.padStart(6)

export function waterfall(title: string, { requests, probed }: { requests: Request[]; probed: Probed }, site: string): string {
  const lines: [number, string][] = [
    ...requests.map((request): [number, string] => [
      request.start,
      `${ms(request.start)} → ${ms(request.end)}  ${request.url.replace(site, '').replace(/^http:\/\/127\.0\.0\.1:\d+/, 'studio ')}`,
    ]),
    ...probed.shifts.map((shift): [number, string] => [
      shift.time,
      `${ms(shift.time)}           shift ${shift.value.toFixed(3)}: ${shift.moved.join(', ')}`,
    ]),
    [probed.firstWidget ?? 0, `${ms(probed.firstWidget ?? 0)}           first widget drawn`],
    [probed.firstScreen ?? 0, `${ms(probed.firstScreen ?? 0)}           first screen drawn, no skeleton on it`],
  ]
  return [`\n${title}`, ...lines.sort((one, other) => one[0] - other[0]).map(([, line]) => line)].join('\n')
}
