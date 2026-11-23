const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const firmar = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '2h' });

exports.register = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
    if (await User.findOne({ email })) {
      return res.status(409).json({ message: 'El correo ya está registrado' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ nombre, email, password: hashed });
    res.status(201).json({ token: firmar(user), user: { id: user._id, nombre, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: 'Error interno' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    // mismo mensaje para correo inexistente y contraseña errónea
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }
    res.json({ token: firmar(user), user: { id: user._id, nombre: user.nombre, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: 'Error interno' });
  }
};

// ponytail: JWT sin estado; el cierre de sesión real es descartar el token en el cliente.
// Lista negra en servidor solo si se necesita revocación inmediata.
exports.logout = (req, res) => res.json({ message: 'Sesión cerrada' });
