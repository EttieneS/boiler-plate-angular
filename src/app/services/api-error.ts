export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
