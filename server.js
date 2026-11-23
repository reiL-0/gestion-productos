require('dotenv').config();
const app = require('./app');

// Vercel importa `app`; en local/otros hosts se levanta el servidor
if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Servidor en http://localhost:${port}`));
}

module.exports = app;
