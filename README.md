# Gestión de productos

API REST + vista web (Node.js, Express, MongoDB/Mongoose, JWT) con pruebas Jest y despliegue en Vercel mediante GitHub Actions.

## Ejecutar en local

```bash
npm install
cp .env.example .env     # completa MONGODB_URI y JWT_SECRET
npm start                # http://localhost:3000  (abre /login.html)
npm test                 # pruebas unitarias (no requieren BD: usan mocks)
```

Variables de entorno (nunca se suben al repo, `.env` está en `.gitignore`):

| Variable | Descripción |
|---|---|
| `MONGODB_URI` | Cadena de conexión de MongoDB Atlas |
| `JWT_SECRET` | Clave para firmar los tokens |
| `PORT` | Puerto local (opcional, 3000) |

## Endpoints

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/auth/register` | No | Registro (`nombre`, `email`, `password` ≥ 6) → token |
| POST | `/auth/login` | No | Inicio de sesión (`email`, `password`) → token |
| POST | `/auth/logout` | Sí | Cierre de sesión (el cliente descarta el token) |
| GET | `/productos` | Sí | Lista productos |
| GET | `/productos/:id` | Sí | Detalle |
| POST | `/productos` | Sí | Crea (`nombre`, `precio` obligatorios; `stock`, `categoria`, `descripcion`) |
| PUT | `/productos/:id` | Sí | Actualiza campos |
| DELETE | `/productos/:id` | Sí | Elimina |
| GET | `/health` | No | Verifica la conexión a MongoDB |

Las rutas protegidas exigen `Authorization: Bearer <token>`. Errores: 400 validación, 401 sin/ inválido token, 404 no encontrado, 409 correo duplicado, 503 BD no disponible, 500 interno.

## Estructura

```
app.js / server.js     Express app y arranque
config/db.js           conexión a MongoDB (reutilizada)
middleware/            auth (JWT), validate (express-validator), errorHandler
models/                User, Product (Mongoose)
controllers/           lógica CRUD y autenticación
routes/                rutas + validaciones
public/                login.html, productos.html, style.css
tests/                 Jest + Supertest (mocks de Mongoose)
.github/workflows/     ci.yml (tests + deploy a Vercel)
```

## Despliegue (Vercel + MongoDB Atlas)

1. **Atlas**: crea el clúster y un usuario de BD; en *Network Access* agrega `0.0.0.0/0` (Vercel usa IPs dinámicas).
2. **Vercel**: importa el repo de GitHub; en *Settings → Environment Variables* define `MONGODB_URI` y `JWT_SECRET`.
3. **CI/CD**: en GitHub → *Settings → Secrets and variables → Actions* agrega `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (este último par sale de `.vercel/project.json` tras `vercel link`).
4. Cada push a `main` ejecuta las pruebas y, si pasan, despliega. En PRs solo corren las pruebas.
5. Verifica con `https://<tu-app>.vercel.app/health`.

## Uso de IA en las pruebas

Las pruebas iniciales de `tests/` se generaron con un asistente de IA a partir del código de controladores y rutas, y se ajustaron manualmente: mocks de Mongoose, comprobación de que la contraseña se guarda con hash, tokens firmados con otra clave o expirados, validaciones 400, IDs inválidos, 404 y fallos de BD (500/503).
