import type { Auth } from '../types/index'

const THIS_MACHINE = ['localhost', '127.0.0.1', '[::1]']

export const THIS_MACHINE_PERSON = 'this machine'

export const namesThisMachine = (hostname: string) => THIS_MACHINE.includes(hostname)

export const localOnly: Auth = (request) => namesThisMachine(new URL(request.url).hostname) && { person: THIS_MACHINE_PERSON }
