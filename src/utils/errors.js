'use strict';

/** HTTP error carrying a status code and a machine-readable code. */
class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const badRequest = (message, details) => new HttpError(400, 'BAD_REQUEST', message, details);
const unauthorized = (message) => new HttpError(401, 'UNAUTHORIZED', message);
const forbidden = (message) => new HttpError(403, 'FORBIDDEN', message);
const notFound = (message) => new HttpError(404, 'NOT_FOUND', message);
const conflict = (message) => new HttpError(409, 'CONFLICT', message);
const locked = (message) => new HttpError(423, 'LOCKED', message);

/** Wraps an async route handler so rejected promises reach the error middleware. */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { HttpError, badRequest, unauthorized, forbidden, notFound, conflict, locked, asyncHandler };
