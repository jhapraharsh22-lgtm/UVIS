const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { isStaff } = require('../middleware/roleCheck');
const ctrl = require('../controllers/extrasController');

router.get('/', authenticate, ctrl.getVideos);
router.post('/', authenticate, isStaff, ctrl.createVideo);
router.delete('/:id', authenticate, isStaff, ctrl.deleteVideo);

module.exports = router;
