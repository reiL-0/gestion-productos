const { isValidObjectId } = require('mongoose');
const Product = require('../models/Product');

const CAMPOS = ['nombre', 'descripcion', 'precio', 'stock', 'categoria'];
const pick = (body) => Object.fromEntries(CAMPOS.filter((c) => body[c] !== undefined).map((c) => [c, body[c]]));
const idInvalido = (res) => res.status(400).json({ message: 'ID inválido' });
const noEncontrado = (res) => res.status(404).json({ message: 'Producto no encontrado' });
const error500 = (res) => res.status(500).json({ message: 'Error interno' });

exports.listar = async (req, res) => {
  try {
    res.json(await Product.find().sort({ createdAt: -1 }));
  } catch (error) {
    error500(res);
  }
};

exports.obtener = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return idInvalido(res);
    const producto = await Product.findById(req.params.id);
    if (!producto) return noEncontrado(res);
    res.json(producto);
  } catch (error) {
    error500(res);
  }
};

exports.crear = async (req, res) => {
  try {
    const producto = await Product.create({ ...pick(req.body), creadoPor: req.user.id });
    res.status(201).json(producto);
  } catch (error) {
    error500(res);
  }
};

exports.actualizar = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return idInvalido(res);
    const producto = await Product.findByIdAndUpdate(req.params.id, pick(req.body), {
      new: true,
      runValidators: true,
    });
    if (!producto) return noEncontrado(res);
    res.json(producto);
  } catch (error) {
    error500(res);
  }
};

exports.eliminar = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return idInvalido(res);
    const producto = await Product.findByIdAndDelete(req.params.id);
    if (!producto) return noEncontrado(res);
    res.json({ message: 'Producto eliminado' });
  } catch (error) {
    error500(res);
  }
};
