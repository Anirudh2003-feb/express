const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Signup page
router.get('/signup', (req, res) => {
  res.render('signup', { error: null });
});

// Handle signup
router.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const user = new User({ username, email, password });
    await user.save();
    res.redirect('/login');
  } catch (err) {
    res.render('signup', { error: err.message });
  }
});

// Login page
router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

// Handle login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.render('login', { error: 'Invalid credentials' });

  const valid = await user.comparePassword(password);
  if (!valid) return res.render('login', { error: 'Invalid credentials' });

  req.session.user = user;
  res.redirect('/urls');
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

module.exports = router;
