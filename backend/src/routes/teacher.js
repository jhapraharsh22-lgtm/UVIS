const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { isTeacher } = require('../middleware/roleCheck');
const ctrl = require('../controllers/teacherController');

router.use(authenticate, isTeacher);

router.get('/classes', ctrl.getMyClasses);
router.get('/teachers', ctrl.getTeachers);
router.get('/classes/:class_id/students', ctrl.getStudentsByClass);
router.get('/homework', ctrl.getHomework);
router.post('/homework', ctrl.createHomework);
router.delete('/homework/:id', ctrl.deleteHomework);
router.post('/attendance', ctrl.markAttendance);
router.get('/attendance', ctrl.getAttendance);
router.get('/grades', ctrl.getGrades);
router.post('/grades', ctrl.addGrade);
router.delete('/grades/:id', ctrl.deleteGrade);
router.get('/timetable', ctrl.getTimetable);
router.post('/timetable', ctrl.addTimetableEntry);
router.delete('/timetable/:id', ctrl.deleteTimetableEntry);

module.exports = router;
