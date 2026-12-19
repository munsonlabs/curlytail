import type { IncomingMessage } from 'node:http'
import { namesThisMachine } from '../auth/localOnly'

const LOOPBACK = ['127.0.0.1', '::1', '::ffff:127.0.0.1']

const hostnameOf = (host: string) => URL.parse(`http://${host}`)?.hostname ?? ''

// A Host header is whatever the sender writes, and localOnly lets in one naming this machine, so a request from
// elsewhere (Vite served to the network) mustn't name it.
export function claimsThisMachine(req: IncomingMessage): boolean {
  const fromThisMachine = LOOPBACK.includes(req.socket.remoteAddress ?? '')
  return !fromThisMachine && namesThisMachine(hostnameOf(req.headers.host ?? 'localhost'))
}
