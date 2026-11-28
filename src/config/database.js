const path = require('node:path');
const { Sequelize } = require('sequelize');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const options = {
  dialect: 'mysql',
  logging: false,
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 }
};

const { MYSQL_PUBLIC_URL, DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT } = process.env;

if (!MYSQL_PUBLIC_URL && !(DB_NAME && DB_USER && DB_PASSWORD && DB_HOST && DB_PORT)) {
  throw new Error('Falta la conexión a Railway. Configura MYSQL_PUBLIC_URL en el archivo .env.');
}

let sequelize;
if (MYSQL_PUBLIC_URL) {
  let url;
  try {
    url = new URL(MYSQL_PUBLIC_URL);
  } catch {
    throw new Error('MYSQL_PUBLIC_URL no tiene un formato válido.');
  }
  if (url.protocol !== 'mysql:' || !url.hostname || !url.port || !url.username ||
      !url.password || url.pathname.length < 2 || url.hostname.endsWith('.railway.internal')) {
    throw new Error('Copia la URL completa de MYSQL_PUBLIC_URL desde Railway.');
  }
  sequelize = new Sequelize(MYSQL_PUBLIC_URL, options);
} else {
  sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    ...options,
    host: DB_HOST,
    port: Number(DB_PORT)
  });
}

module.exports = sequelize;
