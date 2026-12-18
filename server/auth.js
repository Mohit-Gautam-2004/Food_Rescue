const router = require('express').Router();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = mongoose.model('User', new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true }
}));

router.post('/register', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
  if (await User.exists({ email: String(email) })) return res.status(409).json({ error: 'Email taken' });
  await User.create({ email: String(email), password: await bcrypt.hash(String(password), 10) });
  res.sendStatus(201);
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email) });
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return res.status(401).json({ error: 'Wrong email or password' });
  res.json({ token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' }) });
});

function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization.split(' ')[1];
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: 'Login required' });
  }
}
module.exports = { router, requireAuth };