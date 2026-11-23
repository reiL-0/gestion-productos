const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { register, login, logout } = require('../controllers/authController');

const email = body('email').isEmail().withMessage('Correo inválido').normalizeEmail();

router.post(
  '/register',
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio'),
  email,
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  validate,
  register
);
router.post('/login', email, body('password').notEmpty().withMessage('La contraseña es obligatoria'), validate, login);
router.post('/logout', auth, logout);

module.exports = router;
