const mongoose = require('mongoose');

let pending; // reutiliza la conexión entre invocaciones (serverless)

function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!process.env.MONGODB_URI) return Promise.reject(new Error('MONGODB_URI no está definida'));
  pending = pending || mongoose.connect(process.env.MONGODB_URI).catch((e) => { pending = null; throw e; });
  return pending;
}

module.exports = connectDB;
