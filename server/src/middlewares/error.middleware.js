const HttpError = require('../utils/httpError.util');

function errorMiddleware(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Invalid JSON body',
      code: 'invalid_json',
    });
  }

  if (error instanceof HttpError) {
    return res.status(error.status).json({
      error: error.message,
      code: error.code,
    });
  }

  console.error('[server]', error.message);

  return res.status(500).json({
    error: 'Internal server error',
    code: 'server_error',
  });
}

module.exports = errorMiddleware;