/**
 * Zod request validation.
 *
 *   router.post('/', validate({ body: CreateProduct }), handler)
 *
 * Unknown keys are stripped (`.strip()` is the Zod default), so a client cannot
 * smuggle extra columns into a database write. Failures return the standard
 * 422 envelope with per-field details.
 */
import { ApiError } from '../utils/apiError.js';

/**
 * @param {{body?:import('zod').ZodTypeAny, query?:import('zod').ZodTypeAny, params?:import('zod').ZodTypeAny}} schemas
 */
export function validate(schemas = {}) {
  return (req, res, next) => {
    const details = {};

    for (const part of ['params', 'query', 'body']) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part]);
      if (!result.success) {
        details[part] = result.error.issues.map((i) => ({
          path: i.path.join('.') || '(root)',
          message: i.message,
        }));
        continue;
      }
      // Replace with the parsed value so downstream code sees coerced types.
      req[part] = result.data;
    }

    if (Object.keys(details).length > 0) {
      return next(ApiError.validation(details));
    }
    return next();
  };
}

export default validate;
