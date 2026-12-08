function errorHandler(error, _req, res, _next) {
  if (res.headersSent) {
    return;
  }

  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed.',
      errors,
    });
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyValue || {})[0];
    const message =
      field === 'email'
        ? 'An account with this email already exists.'
        : 'A record with this value already exists.';
    return res.status(409).json({ success: false, message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'A supplied ID or value has an invalid format.',
    });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Request body must contain valid JSON.',
    });
  }

  const status = Number(error.status || error.statusCode);
  const safeStatus = status >= 400 && status < 500 ? status : 500;
  const message =
    safeStatus === 500 ? 'Internal server error.' : error.message;

  console.error('Request failed:', error.message);
  return res.status(safeStatus).json({ success: false, message });
}

module.exports = errorHandler;
