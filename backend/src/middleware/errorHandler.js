export function errorHandler(err, _req, res, _next) {
  if (err?.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Image must be under 5 MB.' });
    }
    return res.status(400).json({ error: err.message || 'Image upload failed.' });
  }
  if (err?.status) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }
  if (err?.name === 'ValidationError') {
    const first = Object.values(err.errors || {})[0];
    return res
      .status(400)
      .json({ error: first?.message || 'Validation failed.' });
  }
  if (err?.name === 'CastError') {
    return res.status(404).json({ error: 'Resource not found.' });
  }
  if (err?.code === 11000) {
    if (err?.keyPattern?.email) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists.' });
    }
    return res.status(409).json({ error: 'Duplicate entry.' });
  }
  if (
    err?.name === 'JsonWebTokenError' ||
    err?.name === 'TokenExpiredError'
  ) {
    return res
      .status(401)
      .json({ error: 'Session expired or invalid. Please log in again.' });
  }

  console.error('Unhandled API error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
}
