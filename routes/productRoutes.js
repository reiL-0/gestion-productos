const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const c = require('../controllers/productController');

// La autenticación se aplica en app.js: app.use('/productos', auth)
const id = param('id').isMongoId().withMessage('ID inválido');
const campos = (obligatorios) => {
  const opt = (chain) => (obligatorios ? chain : chain.optional());
  return [
    opt(body('nombre')).trim().notEmpty().withMessage('El nombre es obligatorio'),
    opt(body('precio')).isFloat({ min: 0 }).withMessage('El precio debe ser un número >= 0'),
    body('stock').optional().isInt({ min: 0 }).withMessage('El stock debe ser un entero >= 0'),
    body('descripcion').optional().isString(),
    body('categoria').optional().isString(),
  ];
};

router.get('/', c.listar);
router.get('/:id', id, validate, c.obtener);
router.post('/', campos(true), validate, c.crear);
router.put('/:id', id, campos(false), validate, c.actualizar);
router.delete('/:id', id, validate, c.eliminar);

module.exports = router;
