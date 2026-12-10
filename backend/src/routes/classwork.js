const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { isStaff } = require('../middleware/roleCheck');
const ctrl = require('../controllers/extrasController');

router.get('/', authenticate, ctrl.getClasswork);
router.post('/', authenticate, isStaff, ctrl.createClasswork);
router.delete('/:id', authenticate, isStaff, ctrl.deleteClasswork);

module.exports = router;
