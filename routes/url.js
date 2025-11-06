const express = require('express');
const router = express.Router();
const urlCtrl = require('../controllers/url.controller');

router.get('/urls', urlCtrl.listUrls);
router.get('/urls/new', urlCtrl.showAddForm);
router.post('/urls', urlCtrl.createUrl);
router.get('/urls/:id/edit', urlCtrl.showEditForm);
router.post('/urls/:id/edit', urlCtrl.updateUrl);
router.post('/urls/:id/delete', urlCtrl.deleteUrl);

// short URL redirect - must be last
router.get('/:code', urlCtrl.redirectShort);

module.exports = router;
