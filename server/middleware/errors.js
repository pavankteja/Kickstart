exports.asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.notFound = (req, res) => {
  res.status(404).send({ message: 'Route not found' });
};

// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).send({ message: err.message });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.name === 'MulterError') {
    return res.status(400).send({ message: err.message });
  }
  console.error(err);
  res.status(500).send({ message: 'Something went wrong. Please try again' });
};
