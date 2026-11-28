const express = require('express');
const controller = require('../controllers/product.controller');

const router = express.Router();

router.param('id', controller.loadProduct);
router.get('/', controller.getAllProducts);
router.get('/:id', controller.getProductById);
router.post('/', controller.createProduct);
router.put('/:id', controller.updateProduct);
router.delete('/:id', controller.deleteProduct);

module.exports = router;
