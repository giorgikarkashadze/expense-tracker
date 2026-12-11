/**
 * Validates req[source] against a zod schema and replaces it with the parsed value.
 * Usage: router.post('/', validate(schema), controller)
 */
export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(result.error); // ZodError → handled in errorHandler
    }
    if (source === 'query') {
      req.validatedQuery = result.data;
    } else {
      req[source] = result.data;
    }
    next();
  };
