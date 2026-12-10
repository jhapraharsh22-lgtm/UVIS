const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { isStudent } = require('../middleware/roleCheck');
const ctrl = require('../controllers/studentController');

router.use(authenticate, isStudent);

router.get('/homework', ctrl.getHomework);
router.patch('/homework/:homework_id/done', ctrl.markHomeworkDone);
router.get('/attendance', ctrl.getMyAttendance);
router.get('/grades', ctrl.getMyGrades);
router.get('/timetable', ctrl.getMyTimetable);
router.get('/websites', ctrl.getSchoolWebsites);
router.get('/notifications', ctrl.getNotifications);

module.exports = router;
