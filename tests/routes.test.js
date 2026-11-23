process.env.JWT_SECRET = 'test-secret';
const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../config/db');
jest.mock('../models/User');
jest.mock('../models/Product');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const User = require('../models/User');
const app = require('../app');

const ID = '507f1f77bcf86cd799439011';
const token = jwt.sign({ id: 'u1' }, 'test-secret');
const auth = { Authorization: `Bearer ${token}` };

beforeEach(() => {
  jest.clearAllMocks();
  connectDB.mockResolvedValue();
});

describe('protección JWT en /productos', () => {
  test('401 sin token', async () => {
    const r = await request(app).get('/productos');
    expect(r.status).toBe(401);
  });
  test('401 con token inválido', async () => {
    const r = await request(app).get('/productos').set('Authorization', 'Bearer basura');
    expect(r.status).toBe(401);
  });
  test('401 con token firmado con otra clave', async () => {
    const falso = jwt.sign({ id: 'u1' }, 'otra-clave');
    const r = await request(app).get('/productos').set('Authorization', `Bearer ${falso}`);
    expect(r.status).toBe(401);
  });
  test('401 con token expirado', async () => {
    const viejo = jwt.sign({ id: 'u1' }, 'test-secret', { expiresIn: -10 });
    const r = await request(app).get('/productos').set('Authorization', `Bearer ${viejo}`);
    expect(r.status).toBe(401);
  });
});

describe('CRUD /productos', () => {
  test('GET / lista', async () => {
    Product.find.mockReturnValue({ sort: jest.fn().mockResolvedValue([{ nombre: 'A' }]) });
    const r = await request(app).get('/productos').set(auth);
    expect(r.status).toBe(200);
    expect(r.body).toEqual([{ nombre: 'A' }]);
  });
  test('GET /:id 400 con id inválido', async () => {
    const r = await request(app).get('/productos/abc').set(auth);
    expect(r.status).toBe(400);
  });
  test('GET /:id 404', async () => {
    Product.findById.mockResolvedValue(null);
    const r = await request(app).get(`/productos/${ID}`).set(auth);
    expect(r.status).toBe(404);
  });
  test('POST / crea (201)', async () => {
    Product.create.mockImplementation(async (d) => d);
    const r = await request(app).post('/productos').set(auth).send({ nombre: 'Mouse', precio: 150 });
    expect(r.status).toBe(201);
    expect(r.body.creadoPor).toBe('u1');
  });
  test.each([
    [{ precio: 10 }, 'sin nombre'],
    [{ nombre: 'X' }, 'sin precio'],
    [{ nombre: 'X', precio: -5 }, 'precio negativo'],
    [{ nombre: 'X', precio: 'abc' }, 'precio no numérico'],
    [{ nombre: 'X', precio: 1, stock: 1.5 }, 'stock decimal'],
  ])('POST / 400 %j (%s)', async (body) => {
    const r = await request(app).post('/productos').set(auth).send(body);
    expect(r.status).toBe(400);
    expect(Product.create).not.toHaveBeenCalled();
  });
  test('PUT /:id actualiza parcialmente', async () => {
    Product.findByIdAndUpdate.mockResolvedValue({ nombre: 'Z', precio: 9 });
    const r = await request(app).put(`/productos/${ID}`).set(auth).send({ precio: 9 });
    expect(r.status).toBe(200);
  });
  test('PUT /:id 400 con precio inválido', async () => {
    const r = await request(app).put(`/productos/${ID}`).set(auth).send({ precio: -1 });
    expect(r.status).toBe(400);
  });
  test('DELETE /:id elimina', async () => {
    Product.findByIdAndDelete.mockResolvedValue({ _id: ID });
    const r = await request(app).delete(`/productos/${ID}`).set(auth);
    expect(r.status).toBe(200);
  });
  test('DELETE /:id 404', async () => {
    Product.findByIdAndDelete.mockResolvedValue(null);
    const r = await request(app).delete(`/productos/${ID}`).set(auth);
    expect(r.status).toBe(404);
  });
});

describe('/auth', () => {
  test('register 400 con correo inválido y contraseña corta', async () => {
    const r = await request(app).post('/auth/register').send({ nombre: 'Ana', email: 'no', password: '123' });
    expect(r.status).toBe(400);
    expect(r.body.errors).toHaveLength(2);
  });
  test('register 201', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockImplementation(async (d) => ({ _id: 'u1', ...d }));
    const r = await request(app).post('/auth/register').send({ nombre: 'Ana', email: 'ana@mail.com', password: 'secreto1' });
    expect(r.status).toBe(201);
    expect(r.body.token).toBeDefined();
  });
  test('login 400 sin contraseña', async () => {
    const r = await request(app).post('/auth/login').send({ email: 'ana@mail.com' });
    expect(r.status).toBe(400);
  });
  test('login 401 usuario inexistente', async () => {
    User.findOne.mockReturnValue({ select: jest.fn().mockResolvedValue(null) });
    const r = await request(app).post('/auth/login').send({ email: 'ana@mail.com', password: 'x' });
    expect(r.status).toBe(401);
  });
  test('logout requiere token', async () => {
    expect((await request(app).post('/auth/logout')).status).toBe(401);
    expect((await request(app).post('/auth/logout').set(auth)).status).toBe(200);
  });
});

describe('infraestructura', () => {
  test('503 si MongoDB no conecta', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    connectDB.mockRejectedValue(new Error('fallo'));
    const r = await request(app).get('/productos').set(auth);
    expect(r.status).toBe(503);
  });
  test('/health ok', async () => {
    expect((await request(app).get('/health')).body.status).toBe('ok');
  });
  test('404 en ruta desconocida', async () => {
    expect((await request(app).get('/nada')).status).toBe(404);
  });
  test('400 con JSON mal formado', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const r = await request(app).post('/auth/login').set('Content-Type', 'application/json').send('{malo');
    expect(r.status).toBe(400);
  });
});
