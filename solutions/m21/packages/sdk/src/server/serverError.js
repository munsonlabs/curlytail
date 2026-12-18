/**
 * A mistake in what was asked, with its status: thrown under a route, the handler answers it with its message; the
 * client throws one with the server's own sentence when the server refuses.
 */
export class ServerError extends Error {
  constructor(message, status = 400) {
    super(message)
    this.name = 'ServerError'
    this.status = status
  }
}
