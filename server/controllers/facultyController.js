const crypto = require('crypto');
const {
  User,
  Student,
  Subject,
  Attendance,
  Exam,
  Grade,
  Note,
  Assignment,
  Timetable
} = require('../models/Schemas');

// @desc    Get subjects assigned to logged-in faculty
// @route   GET /api/faculty/subjects
// @access  Private (Faculty)
const getAssignedSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ faculty: req.user._id })
      .populate('course');
    res.json({ success: true, subjects });
  } catch (error) {
    next(error);
  }
};

// @desc    Get students registered in a subject's course/semester
// @route   GET /api/faculty/subjects/:id/students
// @access  Private (Faculty)
const getStudentsBySubject = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) return res.status(404).json({ success: false, message: 'Subject not found' });

    // Fetch students of same course and semester
    const students = await Student.find({
      course: subject.course,
      semester: subject.semester
    }).populate('user', '-password');

    res.json({ success: true, students });
  } catch (error) {
    next(error);
  }
};

// @desc    Record manual attendance sheet
// @route   POST /api/faculty/attendance
// @access  Private (Faculty)
const markAttendance = async (req, res, next) => {
  const { subjectId, date, records } = req.body; // records: [{ student: id, status: 'Present'/'Absent' }]
  try {
    const targetDate = date ? new Date(date) : new Date();
    // Zero out hours to match on day basis
    targetDate.setHours(0, 0, 0, 0);

    // Look for existing attendance document for same subject and date
    let att = await Attendance.findOne({
      subject: subjectId,
      date: {
        $gte: new Date(targetDate.getTime()),
        $lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    if (att) {
      att.records = records;
      await att.save();
    } else {
      att = await Attendance.create({
        subject: subjectId,
        faculty: req.user._id,
        date: targetDate,
        records
      });
    }

    res.json({ success: true, attendance: att });
  } catch (error) {
    next(error);
  }
};

// @desc    Get attendance history logged by faculty
// @route   GET /api/faculty/attendance/history
// @access  Private (Faculty)
const getAttendanceHistory = async (req, res, next) => {
  try {
    const history = await Attendance.find({ faculty: req.user._id })
      .populate('subject')
      .sort({ date: -1 });
    res.json({ success: true, history });
  } catch (error) {
    next(error);
  }
};

// @desc    Enable QR code attendance check-in session
// @route   POST /api/faculty/attendance/qr/start
// @access  Private (Faculty)
const startQrAttendance = async (req, res, next) => {
  const { subjectId } = req.body;
  try {
    const token = crypto.randomBytes(16).toString('hex');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Look for or create attendance document for today
    let att = await Attendance.findOne({
      subject: subjectId,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      }
    });

    if (!att) {
      // Find students in course/semester to default them to Absent
      const subject = await Subject.findById(subjectId);
      const students = await Student.find({ course: subject.course, semester: subject.semester });
      const records = students.map(s => ({ student: s._id, status: 'Absent' }));

      att = new Attendance({
        subject: subjectId,
        faculty: req.user._id,
        date: today,
        records
      });
    }

    att.qrActive = true;
    att.qrToken = token;
    await att.save();

    res.json({
      success: true,
      qrToken: token,
      attendanceId: att._id
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Disable QR code check-in session
// @route   POST /api/faculty/attendance/qr/stop
// @access  Private (Faculty)
const stopQrAttendance = async (req, res, next) => {
  const { attendanceId } = req.body;
  try {
    const att = await Attendance.findById(attendanceId);
    if (!att) return res.status(404).json({ success: false, message: 'Attendance record not found' });

    att.qrActive = false;
    att.qrToken = '';
    await att.save();

    res.json({ success: true, message: 'QR session stopped successfully', attendance: att });
  } catch (error) {
    next(error);
  }
};

// @desc    Record marks/grades for exam/subject
// @route   POST /api/faculty/grades
// @access  Private (Faculty)
const enterMarks = async (req, res, next) => {
  const { examId, subjectId, marks } = req.body; // marks: [{ student: id, marksObtained: number, remarks: string }]
  try {
    const gradePromises = marks.map(async (m) => {
      return await Grade.findOneAndUpdate(
        { exam: examId, subject: subjectId, student: m.student },
        {
          marksObtained: m.marksObtained,
          remarks: m.remarks,
          recordedBy: req.user._id
        },
        { upsert: true, new: true }
      );
    });

    const results = await Promise.all(gradePromises);
    res.json({ success: true, count: results.length, grades: results });
  } catch (error) {
    next(error);
  }
};

// @desc    Get marks entered by faculty
// @route   GET /api/faculty/grades/:subjectId/:examId
// @access  Private (Faculty)
const getSubjectGrades = async (req, res, next) => {
  try {
    const grades = await Grade.find({
      subject: req.params.subjectId,
      exam: req.params.examId
    }).populate('student');
    res.json({ success: true, grades });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload Course Note
// @route   POST /api/faculty/notes
// @access  Private (Faculty)
const uploadNote = async (req, res, next) => {
  const { title, description, subjectId, fileUrl } = req.body;
  try {
    const note = await Note.create({
      title,
      description,
      subject: subjectId,
      faculty: req.user._id,
      fileUrl: fileUrl || ''
    });
    res.status(201).json({ success: true, note });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all Course Notes
// @route   GET /api/faculty/notes
// @access  Private (Faculty)
const getNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ faculty: req.user._id }).populate('subject');
    res.json({ success: true, notes });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete Course Note
// @route   DELETE /api/faculty/notes/:id
// @access  Private (Faculty)
const deleteNote = async (req, res, next) => {
  try {
    await Note.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Note deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Create student Assignment
// @route   POST /api/faculty/assignments
// @access  Private (Faculty)
const createAssignment = async (req, res, next) => {
  const { title, description, subjectId, dueDate, maxMarks } = req.body;
  try {
    const ass = await Assignment.create({
      title,
      description,
      subject: subjectId,
      faculty: req.user._id,
      dueDate,
      maxMarks
    });

    if (req.io) {
      req.io.to('students').emit('new_assignment', ass);
    }

    res.status(201).json({ success: true, assignment: ass });
  } catch (error) {
    next(error);
  }
};

// @desc    Get assignments created by faculty
// @route   GET /api/faculty/assignments
// @access  Private (Faculty)
const getAssignments = async (req, res, next) => {
  try {
    const assignments = await Assignment.find({ faculty: req.user._id })
      .populate('subject')
      .populate('submissions.student');
    res.json({ success: true, assignments });
  } catch (error) {
    next(error);
  }
};

// @desc    Grade a student's submitted assignment
// @route   PUT /api/faculty/assignments/:id/grade
// @access  Private (Faculty)
const gradeSubmission = async (req, res, next) => {
  const { submissionId, marksObtained, feedback } = req.body;
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });

    const submission = assignment.submissions.id(submissionId);
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });

    submission.marksObtained = marksObtained;
    submission.feedback = feedback || '';

    await assignment.save();

    if (req.io) {
      req.io.to('students').emit('new_grade', { assignmentId: assignment._id, studentId: submission.student });
    }

    res.json({ success: true, assignment });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch timetable for faculty based on their subjects
// @route   GET /api/faculty/timetable
// @access  Private (Faculty)
const getFacultyTimetable = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ faculty: req.user._id });
    const subjectIds = subjects.map(s => s._id);

    // Find timetable records containing these subjects
    const slots = await Timetable.find({
      'slots.subject': { $in: subjectIds }
    }).populate('course').populate('slots.subject');

    res.json({ success: true, timetable: slots });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
