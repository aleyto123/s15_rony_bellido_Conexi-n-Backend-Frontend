const express = require('express');
const controller = require('../controllers/product.controller');
const { requireSession, requireAdmin } = require('../auth');

const router = express.Router();
router.use(requireSession);
router.use((req, res, next) => {
  if (['GET', 'HEAD'].includes(req.method)) return next();
  return requireAdmin(req, res, next);
});

router.param('id', controller.loadProduct);
router.get('/', controller.getAllProducts);
router.get('/:id', controller.getProductById);
router.post('/', controller.createProduct);
router.put('/:id', controller.updateProduct);
router.delete('/:id', controller.deleteProduct);

module.exports = router;
