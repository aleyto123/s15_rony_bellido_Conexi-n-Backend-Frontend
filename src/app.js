const express = require('express');
const cors = require('cors');
const productsRouter = require('./routes/products');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/products', productsRouter);
app.get('/', (req, res) => res.json({ message: 'API E-commerce funcionando' }));
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'JSON inválido', data: null });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Solicitud demasiado grande', data: null });
  }
  console.error('Error al procesar la solicitud:', error.name);
  return res.status(500).json({ success: false, message: 'Error interno del servidor', data: null });
});

module.exports = app;
