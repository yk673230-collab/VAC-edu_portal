const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardData,
  scanQrAttendance,
  getStudentTimetable,
  getStudentNotes,
  getStudentAssignments,
  submitAssignment,
  getStudentGrades,
  submitComplaint,
  getComplaints,
  getPlacements,
  applyForPlacement,
  getAiInsights
} = require('../controllers/studentController');

const { generateFeeReceiptPDF, generateAttendancePDF } = require('../services/reportService');
const { Student, Subject, Attendance } = require('../models/Schemas');

// Require Student authentication
router.use(protect);
router.use(authorize('student'));

router.get('/dashboard', getDashboardData);
router.post('/attendance/qr-scan', scanQrAttendance);
router.get('/timetable', getStudentTimetable);
router.get('/notes', getStudentNotes);

router.route('/assignments')
  .get(getStudentAssignments);
router.post('/assignments/:id/submit', submitAssignment);

router.get('/grades', getStudentGrades);

router.route('/complaints')
  .post(submitComplaint)
  .get(getComplaints);

router.get('/placements', getPlacements);
router.post('/placements/:id/apply', applyForPlacement);

router.get('/ai-insights', getAiInsights);

// PDF exports
router.get('/fees/:recordId/receipt', async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate('user', 'name')
      .populate('course');
      
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });
    
    const record = student.feeRecords.id(req.params.recordId);
    if (!record) return res.status(404).json({ success: false, message: 'Fee invoice record not found' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=receipt_${record.title.replace(/\s+/g, '_')}.pdf`);

    generateFeeReceiptPDF(student, record, res);
  } catch (error) {
    next(error);
  }
});

router.get('/attendance/export', async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate('user', 'name')
      .populate('course');

    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

    const subjects = await Subject.find({ course: student.course, semester: student.semester });
    const subjectIds = subjects.map(s => s._id);
    const attendances = await Attendance.find({ subject: { $in: subjectIds } });

    const subjectRecords = subjects.map(sub => {
      let total = 0;
      let present = 0;
      attendances.forEach(att => {
        if (String(att.subject) === String(sub._id)) {
          const record = att.records.find(r => String(r.student) === String(student._id));
          if (record) {
            total++;
            if (record.status === 'Present') present++;
          }
        }
      });
      return {
        code: sub.code,
        name: sub.name,
        percentage: total > 0 ? Math.round((present / total) * 100) : 100
      };
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=attendance_report_${student.rollNumber}.pdf`);

    generateAttendancePDF(student, subjectRecords, res);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
