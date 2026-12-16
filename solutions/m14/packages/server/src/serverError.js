/** A mistake in what was asked, thrown from anywhere under a route: the handler answers its `status`, with its message. */
export class ServerError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ServerError'
    this.status = status
  }
}
