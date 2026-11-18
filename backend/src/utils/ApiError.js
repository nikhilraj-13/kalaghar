export class ApiError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function bad(message, status = 400) {
  return new ApiError(message, status);
}
