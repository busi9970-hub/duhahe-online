/**
 * Single JSON response shape for the whole API.
 *
 * Success: { "data": ..., "meta": {...} }
 * Failure: { "error": { "code", "message", "details"? }, "requestId": "..." }
 *
 * Documented in docs/API.md — keep the two in sync.
 */

/** @param {import('express').Response} res */
export function ok(res, data, meta, statusCode = 200) {
  const body = { data };
  if (meta !== undefined) body.meta = meta;
  return res.status(statusCode).json(body);
}

/** @param {import('express').Response} res */
export function created(res, data, meta) {
  return ok(res, data, meta, 201);
}

/** @param {import('express').Response} res */
export function noContent(res) {
  return res.status(204).end();
}

/** @param {import('express').Response} res */
export function fail(res, statusCode, code, message, details, requestId) {
  const error = { code, message };
  if (details !== undefined) error.details = details;
  const body = { error };
  if (requestId) body.requestId = requestId;
  return res.status(statusCode).json(body);
}

/**
 * Standard pagination envelope.
 * @param {{page:number,pageSize:number,total:number}} page
 */
export function pageMeta({ page, pageSize, total }) {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    hasNext: page * pageSize < total,
    hasPrev: page > 1,
  };
}

export default { ok, created, noContent, fail, pageMeta };
