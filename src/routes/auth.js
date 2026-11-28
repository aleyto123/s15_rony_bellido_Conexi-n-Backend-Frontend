const express = require('express');
const { rateLimit } = require('express-rate-limit');
const auth = require('../auth');

const router = express.Router();
const throttle = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Demasiados intentos. Vuelve a intentarlo más tarde.', data: null }
});

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
router.post('/register', throttle, auth.register);
router.post('/login', throttle, auth.login);
router.get('/me', auth.requireSession, (req, res) => {
  res.json({ success: true, message: 'Sesión activa', data: req.user });
});
router.post('/logout', auth.requireSession, auth.logout);

module.exports = router;
