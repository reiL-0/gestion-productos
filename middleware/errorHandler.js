const notFound = (req, res) => res.status(404).json({ message: 'Ruta no encontrada' });

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(err);
  const status = err.type === 'entity.parse.failed' ? 400 : 500;
  res.status(status).json({ message: status === 400 ? 'JSON mal formado' : 'Error interno' });
};

module.exports = { notFound, errorHandler };
