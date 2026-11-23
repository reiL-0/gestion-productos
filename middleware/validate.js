const { validationResult } = require('express-validator');

// Responde 400 con el detalle si alguna validación de express-validator falló
module.exports = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400).json({
    message: 'Datos inválidos',
    errors: errors.array().map((e) => ({ campo: e.path, mensaje: e.msg })),
  });
};
