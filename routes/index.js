const express = require('express');
const router = express.Router();

router.get('/', function(req, res) {
  res.render('index', { title: 'Welcome to URL Shortener', user: req.session.user });
});

module.exports = router;
