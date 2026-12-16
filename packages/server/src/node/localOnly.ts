import type { Auth } from '../types/index'

const THIS_MACHINE = ['localhost', '127.0.0.1', '[::1]']

export const localOnly: Auth = (request) => THIS_MACHINE.includes(new URL(request.url).hostname)
