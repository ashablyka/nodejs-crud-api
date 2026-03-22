export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Not Found") {
    super(404, message);
    this.name = "NotFoundError";
  }
}

export class BadGatewayError extends AppError {
  constructor(message = "Bad Gateway") {
    super(502, message);
    this.name = "BadGatewayError";
  }
}

export class ServiceUnavailableError extends AppError {
  constructor(message = "Service Unavailable") {
    super(503, message);
    this.name = "ServiceUnavailableError";
  }
}
