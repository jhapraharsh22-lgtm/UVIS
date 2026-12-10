const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { isStaff } = require('../middleware/roleCheck');
const ctrl = require('../controllers/mediaController');

// Any logged-in school user (student or staff) can list and view/download files
router.get('/', authenticate, ctrl.listMedia);
router.get('/:id', authenticate, ctrl.getMediaFile);

// Admin & Staff can upload and delete files
router.post('/', authenticate, isStaff, ctrl.uploadMedia);
router.delete('/:id', authenticate, isStaff, ctrl.deleteMedia);

module.exports = router;
