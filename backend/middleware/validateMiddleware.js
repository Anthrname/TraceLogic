const { ZodError } = require('zod');

/**
 * Middleware factory untuk memvalidasi req.body, req.params, atau req.query menggunakan skema Zod.
 */
function validateRequest({ body, params, query }) {
  return (req, res, next) => {
    try {
      if (params) {
        req.params = params.parse(req.params);
      }
      if (query) {
        req.query = query.parse(req.query);
      }
      if (body) {
        req.body = body.parse(req.body);
      }
      return next();
    } catch (err) {
      if (err instanceof ZodError) {
        const firstIssue = err.issues?.[0];
        return res.status(400).json({
          success: false,
          message: firstIssue?.message || 'Data permintaan tidak valid.',
          errors: err.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
          })),
        });
      }
      return next(err);
    }
  };
}

module.exports = { validateRequest };
