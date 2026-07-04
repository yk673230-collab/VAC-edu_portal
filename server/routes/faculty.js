const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAssignedSubjects,
  getStudentsBySubject,
  markAttendance,
  getAttendanceHistory,
  startQrAttendance,
  stopQrAttendance,
  enterMarks,
  getSubjectGrades,
  uploadNote,
  getNotes,
  deleteNote,
  createAssignment,
  getAssignments,
  gradeSubmission,
  getFacultyTimetable
} = require('../controllers/facultyController');

const { generateGradesExcel } = require('../services/reportService');
const { Subject, Exam, Grade } = require('../models/Schemas');

// Require Faculty authentication
router.use(protect);
router.use(authorize('faculty'));

router.get('/subjects', getAssignedSubjects);
router.get('/exams', async (req, res, next) => {
  try {
    const exams = await Exam.find({});
    res.json({ success: true, exams });
  } catch (error) {
    next(error);
  }
});
router.get('/subjects/:id/students', getStudentsBySubject);
router.route('/attendance')
  .post(markAttendance);
router.get('/attendance/history', getAttendanceHistory);

router.post('/attendance/qr/start', startQrAttendance);
router.post('/attendance/qr/stop', stopQrAttendance);

router.route('/grades')
  .post(enterMarks);
router.get('/grades/:subjectId/:examId', getSubjectGrades);

// Excel export for grades
router.get('/grades/:subjectId/:examId/export', async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.subjectId);
    const exam = await Exam.findById(req.params.examId);
    if (!subject || !exam) {
      return res.status(404).json({ success: false, message: 'Subject or Exam not found' });
    }

    const grades = await Grade.find({
      subject: req.params.subjectId,
      exam: req.params.examId
    }).populate({
      path: 'student',
      populate: { path: 'user', select: 'name' }
    });

    const workbook = await generateGradesExcel(subject, exam, grades);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=grades_${subject.code}_${exam.title.replace(/\s+/g, '_')}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
});

router.route('/notes')
  .post(uploadNote)
  .get(getNotes);
router.delete('/notes/:id', deleteNote);

router.route('/assignments')
  .post(createAssignment)
  .get(getAssignments);
router.put('/assignments/:id/grade', gradeSubmission);

router.get('/timetable', getFacultyTimetable);

module.exports = router;
