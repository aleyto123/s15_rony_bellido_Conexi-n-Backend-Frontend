const Product = require('../models/Product');
const Category = require('../models/Category');

function reply(res, status, message, data = null) {
  return res.status(status).json({ success: status < 400, message, data });
}

async function productInput(req, res, requireAll) {
  if (!req.body || Array.isArray(req.body) || typeof req.body !== 'object') {
    reply(res, 400, 'Envía los datos del producto como JSON');
    return;
  }

  const { nombre, precio, descripcion, CategoryId, ImageUrl } = req.body;
  if ((requireAll || nombre !== undefined) &&
      (typeof nombre !== 'string' || !nombre.trim() || Array.from(nombre.trim()).length > 100)) {
    reply(res, 400, 'El nombre debe tener entre 1 y 100 caracteres');
    return;
  }
  if ((requireAll || precio !== undefined) &&
      !((typeof precio === 'string' || typeof precio === 'number') &&
        /^\d{1,8}(\.\d{1,2})?$/.test(String(precio)) && Number(precio) > 0)) {
    reply(res, 400, 'El precio debe ser mayor a 0 y tener hasta dos decimales');
    return;
  }
  if (descripcion != null && (typeof descripcion !== 'string' ||
      Buffer.byteLength(descripcion, 'utf8') > 65535)) {
    reply(res, 400, 'La descripción debe ser texto de hasta 65535 bytes');
    return;
  }

  if (CategoryId !== undefined && CategoryId !== null &&
      (!Number.isInteger(CategoryId) || CategoryId < 1 || CategoryId > 2147483647 || !await Category.findByPk(CategoryId))) {
    reply(res, 400, 'Elige una categoría válida');
    return;
  }

  if (ImageUrl !== undefined && ImageUrl !== null) {
    const url = typeof ImageUrl === 'string' && ImageUrl.length <= 2048 ? URL.parse(ImageUrl) : null;
    if (url?.protocol !== 'https:' || url.username || url.password) {
      reply(res, 400, 'La imagen debe tener una URL HTTPS válida');
      return;
    }
  }

  const values = {};
  if (CategoryId !== undefined) values.CategoryId = CategoryId;
  if (ImageUrl !== undefined) values.ImageUrl = ImageUrl;
  if (nombre !== undefined) values.nombre = nombre.trim();
  if (precio !== undefined) values.precio = precio;
  if (descripcion !== undefined) values.descripcion = descripcion;
  return values;
}

exports.getAllProducts = async (req, res) => {
  const products = await Product.findAll();
  return reply(res, 200, 'Productos obtenidos correctamente', products);
};

exports.loadProduct = async (req, res, next, id) => {
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
    return reply(res, 400, 'El ID del producto debe ser un entero positivo válido');
  }
  const product = await Product.findByPk(id);
  if (!product) return reply(res, 404, 'Producto no encontrado');
  req.product = product;
  next();
};

exports.getProductById = (req, res) => {
  return reply(res, 200, 'Producto obtenido correctamente', req.product);
};

exports.createProduct = async (req, res) => {
  const values = await productInput(req, res, true);
  if (!values) return;
  const product = await Product.create(values);
  return reply(res, 201, 'Producto creado correctamente', product);
};

exports.updateProduct = async (req, res) => {
  const values = await productInput(req, res, false);
  if (!values) return;
  const product = await req.product.update(values);
  return reply(res, 200, 'Producto actualizado correctamente', product);
};

exports.deleteProduct = async (req, res) => {
  await req.product.destroy();
  return reply(res, 200, 'Producto eliminado correctamente');
};
