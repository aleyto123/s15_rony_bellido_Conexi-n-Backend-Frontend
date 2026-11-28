const express = require('express');
const cors = require('cors');
const productsRouter = require('./routes/products');

const authRouter = require('./routes/auth');
const { requireSession } = require('./auth');
const Category = require('./models/Category');

const app = express();
if (process.env.RENDER) app.set('trust proxy', 1);
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS || '').split(',').map((value) => value.trim().replace(/\/$/, '')).filter(Boolean)
);
if (!process.env.RENDER) {
  allowedOrigins.add('http://localhost:3000');
  allowedOrigins.add('http://127.0.0.1:3000');
}

app.use(cors({
  origin(origin, callback) {
    callback(null, Boolean(origin && allowedOrigins.has(origin)));
  }
}));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.get('/api/categories', requireSession, async (req, res) => {
  const categories = await Category.findAll({ order: [['name', 'ASC']] });
  res.json({ success: true, message: 'Categorías obtenidas', data: categories });
});
app.get('/health', (req, res) => res.json({ status: 'ok' }));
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
