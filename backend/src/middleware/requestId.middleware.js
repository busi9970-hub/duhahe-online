/**
 * Assigns a request id to every request and echoes it as x-request-id.
 * The id is attached to the log line and to every error response, which is
 * what makes a production incident traceable.
 */
import crypto from 'node:crypto';

const HEADER = 'x-request-id';
// Only accept a caller-supplied id if it is a simple opaque token: prevents
// header injection and log forging.
const SAFE_ID = /^[A-Za-z0-9._-]{8,64}$/;

export function requestId(req, res, next) {
  const incoming = req.get(HEADER);
  req.id = incoming && SAFE_ID.test(incoming) ? incoming : crypto.randomUUID();
  res.setHeader(HEADER, req.id);
  next();
}

export default requestId;
