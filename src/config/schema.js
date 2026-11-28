const db = require('./database');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { Role } = require('../models/accounts');

const initialCategories = [
  ['Computación', /laptop|monitor|ideapad/i],
  ['Periféricos', /mouse|teclado/i],
  ['Audio', /audífonos|auriculares/i],
  ['Wearables', /smartwatch|mi band/i]
];

async function prepareSchema() {
  await db.sync();
  const schema = db.getQueryInterface();
  const columns = await schema.describeTable(Product.getTableName());
  for (const name of ['CategoryId', 'ImageUrl']) {
    if (columns[name]) continue;
    try {
      await schema.addColumn(Product.getTableName(), name, Product.getAttributes()[name]);
    } catch (error) {
      if (error.original?.code !== 'ER_DUP_FIELDNAME') throw error;
    }
  }

  for (const name of ['CUSTOMER', 'ADMIN']) {
    await Role.findOrCreate({ where: { name } });
  }
  const categories = await Promise.all(initialCategories.map(async ([name, pattern]) => {
    const [category] = await Category.findOrCreate({ where: { name } });
    return { id: category.id, pattern };
  }));
  const products = await Product.findAll({ where: { CategoryId: null } });
  for (const { id, nombre } of products) {
    const category = categories.find(({ pattern }) => pattern.test(nombre));
    if (category) await Product.update({ CategoryId: category.id }, { where: { id, CategoryId: null } });
  }
}

module.exports = prepareSchema;
