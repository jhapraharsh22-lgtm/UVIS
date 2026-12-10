const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { isAdmin } = require('../middleware/roleCheck');
const ctrl = require('../controllers/adminController');

// All admin routes require authentication + admin role
router.use(authenticate, isAdmin);

// Users
router.get('/users', ctrl.getAllUsers);
router.post('/users', ctrl.addUser);
router.put('/users/:id', ctrl.updateUser);
router.delete('/users/:id', ctrl.deleteUser);

// Classes
router.get('/classes', ctrl.getClasses);
router.post('/classes', ctrl.addClass);
router.delete('/classes/:id', ctrl.deleteClass);

// School Websites
router.get('/websites', ctrl.getWebsites);
router.post('/websites', ctrl.addWebsite);
router.delete('/websites/:id', ctrl.deleteWebsite);

// Social Links
router.get('/social-links', ctrl.getSocialLinks);
router.post('/social-links', ctrl.addSocialLink);
router.delete('/social-links/:id', ctrl.deleteSocialLink);

// OTP Settings (MSG91)
router.get('/otp-config', ctrl.getOtpConfig);
router.post('/otp-config', ctrl.saveOtpConfig);

module.exports = router;
