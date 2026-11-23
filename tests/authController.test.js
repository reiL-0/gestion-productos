process.env.JWT_SECRET = 'test-secret';
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

jest.mock('../models/User');
const User = require('../models/User');
const { register, login, logout } = require('../controllers/authController');

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

beforeEach(() => jest.clearAllMocks());

describe('register', () => {
  const req = { body: { nombre: 'Ana', email: 'ana@mail.com', password: 'secreto1' } };

  test('crea el usuario, guarda la contraseña hasheada y devuelve JWT (201)', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockImplementation(async (d) => ({ _id: 'u1', ...d }));
    const res = mockRes();
    await register(req, res);

    const guardado = User.create.mock.calls[0][0];
    expect(guardado.password).not.toBe('secreto1'); // nunca texto plano
    expect(await bcrypt.compare('secreto1', guardado.password)).toBe(true);
    expect(res.status).toHaveBeenCalledWith(201);
    const { token } = res.json.mock.calls[0][0];
    expect(jwt.verify(token, 'test-secret').id).toBe('u1');
  });

  test('409 si el correo ya existe', async () => {
    User.findOne.mockResolvedValue({ _id: 'u1' });
    const res = mockRes();
    await register(req, res);
    expect(res.status).toHaveBeenCalledWith(409);
    expect(User.create).not.toHaveBeenCalled();
  });

  test('500 si la base de datos falla', async () => {
    User.findOne.mockRejectedValue(new Error('db'));
    const res = mockRes();
    await register(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('login', () => {
  const req = { body: { email: 'ana@mail.com', password: 'secreto1' } };
  const conPassword = (u) => ({ select: jest.fn().mockResolvedValue(u) });

  test('devuelve JWT con credenciales correctas', async () => {
    const hash = await bcrypt.hash('secreto1', 4);
    User.findOne.mockReturnValue(conPassword({ _id: 'u1', nombre: 'Ana', email: 'ana@mail.com', password: hash }));
    const res = mockRes();
    await login(req, res);
    expect(res.status).not.toHaveBeenCalled();
    expect(jwt.verify(res.json.mock.calls[0][0].token, 'test-secret').id).toBe('u1');
  });

  test('401 con contraseña incorrecta', async () => {
    const hash = await bcrypt.hash('otra', 4);
    User.findOne.mockReturnValue(conPassword({ _id: 'u1', password: hash }));
    const res = mockRes();
    await login(req, res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('401 si el usuario no existe', async () => {
    User.findOne.mockReturnValue(conPassword(null));
    const res = mockRes();
    await login(req, res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('500 si la base de datos falla', async () => {
    User.findOne.mockReturnValue({ select: jest.fn().mockRejectedValue(new Error('db')) });
    const res = mockRes();
    await login(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

test('logout responde mensaje', () => {
  const res = mockRes();
  logout({}, res);
  expect(res.json).toHaveBeenCalledWith({ message: 'Sesión cerrada' });
});
