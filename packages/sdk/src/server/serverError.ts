export class ServerError extends Error {
  readonly status: number

  constructor(message: string, status = 400) {
    super(message)
    this.name = 'ServerError'
    this.status = status
  }
}
