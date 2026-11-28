const { randomBytes } = require('node:crypto');
const db = require('../src/config/database');
const prepareSchema = require('../src/config/schema');
const { User } = require('../src/models/accounts');
const { hashPassword } = require('../src/auth');

(async () => {
  await prepareSchema();
  for (const roleName of ['CUSTOMER', 'ADMIN']) {
    const email = 'demo-' + roleName.toLowerCase() + '-' + randomBytes(4).toString('hex') + '@example.com';
    const password = randomBytes(18).toString('base64url');
    await User.create({ email, passwordHash: await hashPassword(password), roleName });
    console.log(roleName + '\t' + email + '\t' + password);
  }
})().catch((error) => {
  console.error('No se pudo crear las cuentas de demostración.', error.original?.code || error.name);
  process.exitCode = 1;
}).finally(() => db.close());
