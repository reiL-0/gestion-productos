const jwt = require('jsonwebtoken');

// Exige "Authorization: Bearer <token>" y deja el id del usuario en req.user
module.exports = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Token requerido' });
  }
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id };
    next();
  } catch {
    res.status(401).json({ message: 'Token inválido o expirado' });
  }
};
