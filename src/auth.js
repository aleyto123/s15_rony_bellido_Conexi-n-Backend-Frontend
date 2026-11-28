const { randomBytes, createHash, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const { Op, UniqueConstraintError } = require('sequelize');
const { User, Session } = require('./models/accounts');
const derive = promisify(scrypt);
const ttl = 60 * 60 * 24;
const dummySalt = randomBytes(16).toString('hex');

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + (await derive(password, salt, 64)).toString('hex');
}

async function verifyPassword(password, hash) {
  const [salt, key] = hash ? hash.split(':') : [dummySalt, '0'.repeat(128)];
  const candidate = await derive(password, salt, 64);
  return timingSafeEqual(candidate, Buffer.from(key, 'hex')) && Boolean(hash);
}

function parseCredentials(body) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = body?.password;
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== 'string' || password.length < 10 || password.length > 128) return null;
  return { email, password };
}

function failure(res, status, message) {
  return res.status(status).json({ success: false, message, data: null });
}

function identity(user) {
  return { email: user.email, role: user.roleName };
}

const fingerprint = (token) => createHash('sha256').update(token).digest('hex');

async function issueSession(res, user, status) {
  const token = randomBytes(32).toString('hex');
  const now = new Date();
  await Session.destroy({ where: { expiresAt: { [Op.lte]: now } } });
  await Session.create({ fingerprint: fingerprint(token), userId: user.id, expiresAt: new Date(now.getTime() + ttl * 1000) });
  return res.status(status).json({
    success: true, message: 'Sesión iniciada', data: { user: identity(user), token, maxAge: ttl }
  });
}

async function register(req, res) {
  const credentials = parseCredentials(req.body);
  if (!credentials) return failure(res, 400, 'Ingresa un correo válido y una contraseña de 10 a 128 caracteres.');
  try {
    const user = await User.create({
      email: credentials.email, passwordHash: await hashPassword(credentials.password), roleName: 'CUSTOMER'
    });
    return issueSession(res, user, 201);
  } catch (error) {
    if (error instanceof UniqueConstraintError) return failure(res, 409, 'Ese correo ya tiene una cuenta.');
    throw error;
  }
}

async function login(req, res) {
  const credentials = parseCredentials(req.body);
  if (!credentials) return failure(res, 401, 'Correo o contraseña incorrectos.');
  const user = await User.findOne({ where: { email: credentials.email } });
  if (!await verifyPassword(credentials.password, user?.passwordHash)) {
    return failure(res, 401, 'Correo o contraseña incorrectos.');
  }
  return issueSession(res, user, 200);
}

async function requireSession(req, res, next) {
  const token = req.get('authorization')?.match(/^Bearer ([0-9a-f]{64})$/i)?.[1];
  if (!token) return failure(res, 401, 'Inicia sesión para continuar.');
  const session = await Session.findOne({
    where: { fingerprint: fingerprint(token), expiresAt: { [Op.gt]: new Date() } },
    include: { model: User, attributes: ['email', 'roleName'], required: true }
  });
  if (!session) return failure(res, 401, 'Inicia sesión para continuar.');
  req.session = session;
  req.user = identity(session.User);
  next();
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'ADMIN') return failure(res, 403, 'Esta acción requiere una cuenta ADMIN.');
  next();
}

async function logout(req, res) {
  await req.session.destroy();
  return res.json({ success: true, message: 'Sesión cerrada', data: null });
}

module.exports = { register, login, requireSession, requireAdmin, logout, hashPassword, parseCredentials };
