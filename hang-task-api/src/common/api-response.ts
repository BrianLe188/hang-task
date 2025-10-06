export class ApiResponse<T> {
  constructor(
    public result: T,
    public statusCode: number,
    public message = 'Request successful',
  ) {}
}
