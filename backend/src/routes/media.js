const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { isStaff } = require('../middleware/roleCheck');
const ctrl = require('../controllers/mediaController');

// Any logged-in school user (student or staff) can list and view/download/stream files
router.get('/', authenticate, ctrl.listMedia);
router.get('/:id', authenticate, ctrl.getMediaFile);

// Admin & Staff can upload (chunked for large files, single raw for small files, JSON) and delete
router.post('/init', authenticate, isStaff, ctrl.initChunkedUpload);
router.post('/:id/chunk/:index', authenticate, isStaff, ctrl.uploadChunk);
router.post('/:id/complete', authenticate, isStaff, ctrl.completeChunkedUpload);
router.post('/raw', authenticate, isStaff, ctrl.uploadRawMedia);
router.post('/', authenticate, isStaff, ctrl.uploadMedia);
router.delete('/:id', authenticate, isStaff, ctrl.deleteMedia);

module.exports = router;
