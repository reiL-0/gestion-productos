const path = require('path');
const express = require('express');
const connectDB = require('./config/db');
const auth = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Middleware de conexión a MongoDB (solo para la API)
const db = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('MongoDB:', error.message);
    res.status(503).json({ message: 'Base de datos no disponible' });
  }
};

app.get('/health', db, (req, res) => res.json({ status: 'ok', db: 'conectada' }));
app.use('/auth', db, require('./routes/authRoutes'));
app.use('/productos', db, auth, require('./routes/productRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
