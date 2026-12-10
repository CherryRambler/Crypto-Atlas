/**
 * Creates an Error carrying an HTTP status, which the global error handler
 * sends to the client (instead of turning every failure into a 500).
 */
export function httpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}
