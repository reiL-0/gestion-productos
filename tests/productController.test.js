jest.mock('../models/Product');
const Product = require('../models/Product');
const c = require('../controllers/productController');

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};
const ID = '507f1f77bcf86cd799439011';

beforeEach(() => jest.clearAllMocks());

describe('listar', () => {
  test('devuelve los productos', async () => {
    Product.find.mockReturnValue({ sort: jest.fn().mockResolvedValue([{ nombre: 'A' }]) });
    const res = mockRes();
    await c.listar({}, res);
    expect(res.json).toHaveBeenCalledWith([{ nombre: 'A' }]);
  });
  test('500 si falla la BD', async () => {
    Product.find.mockImplementation(() => { throw new Error('db'); });
    const res = mockRes();
    await c.listar({}, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('obtener', () => {
  test('devuelve el producto', async () => {
    Product.findById.mockResolvedValue({ nombre: 'A' });
    const res = mockRes();
    await c.obtener({ params: { id: ID } }, res);
    expect(res.json).toHaveBeenCalledWith({ nombre: 'A' });
  });
  test('400 con ID inválido', async () => {
    const res = mockRes();
    await c.obtener({ params: { id: 'xyz' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(Product.findById).not.toHaveBeenCalled();
  });
  test('404 si no existe', async () => {
    Product.findById.mockResolvedValue(null);
    const res = mockRes();
    await c.obtener({ params: { id: ID } }, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });
  test('500 si falla la BD', async () => {
    Product.findById.mockRejectedValue(new Error('db'));
    const res = mockRes();
    await c.obtener({ params: { id: ID } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('crear', () => {
  test('201, asigna creadoPor e ignora campos no permitidos', async () => {
    Product.create.mockImplementation(async (d) => d);
    const res = mockRes();
    await c.crear({ body: { nombre: 'A', precio: 5, creadoPor: 'hacker' }, user: { id: 'u1' } }, res);
    expect(Product.create).toHaveBeenCalledWith({ nombre: 'A', precio: 5, creadoPor: 'u1' });
    expect(res.status).toHaveBeenCalledWith(201);
  });
  test('500 si falla la BD', async () => {
    Product.create.mockRejectedValue(new Error('db'));
    const res = mockRes();
    await c.crear({ body: {}, user: { id: 'u1' } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('actualizar', () => {
  test('devuelve el producto actualizado', async () => {
    Product.findByIdAndUpdate.mockResolvedValue({ nombre: 'B' });
    const res = mockRes();
    await c.actualizar({ params: { id: ID }, body: { nombre: 'B' } }, res);
    expect(Product.findByIdAndUpdate).toHaveBeenCalledWith(ID, { nombre: 'B' }, { new: true, runValidators: true });
    expect(res.json).toHaveBeenCalledWith({ nombre: 'B' });
  });
  test('400 con ID inválido', async () => {
    const res = mockRes();
    await c.actualizar({ params: { id: '1' }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });
  test('404 si no existe', async () => {
    Product.findByIdAndUpdate.mockResolvedValue(null);
    const res = mockRes();
    await c.actualizar({ params: { id: ID }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });
  test('500 si falla la BD', async () => {
    Product.findByIdAndUpdate.mockRejectedValue(new Error('db'));
    const res = mockRes();
    await c.actualizar({ params: { id: ID }, body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('eliminar', () => {
  test('elimina y confirma', async () => {
    Product.findByIdAndDelete.mockResolvedValue({ _id: ID });
    const res = mockRes();
    await c.eliminar({ params: { id: ID } }, res);
    expect(res.json).toHaveBeenCalledWith({ message: 'Producto eliminado' });
  });
  test('400 con ID inválido', async () => {
    const res = mockRes();
    await c.eliminar({ params: { id: 'x' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });
  test('404 si no existe', async () => {
    Product.findByIdAndDelete.mockResolvedValue(null);
    const res = mockRes();
    await c.eliminar({ params: { id: ID } }, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });
  test('500 si falla la BD', async () => {
    Product.findByIdAndDelete.mockRejectedValue(new Error('db'));
    const res = mockRes();
    await c.eliminar({ params: { id: ID } }, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});
