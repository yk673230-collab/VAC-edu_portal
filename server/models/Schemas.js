const mongoose = require('mongoose');

// ==========================================
// 1. USER MODEL
// ==========================================
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'faculty', 'student'], required: true },
  profilePicture: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// ==========================================
// 2. DEPARTMENT MODEL
// ==========================================
const DepartmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  description: { type: String, default: '' }
});

// ==========================================
// 3. COURSE MODEL
// ==========================================
const CourseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  durationYears: { type: Number, required: true }
});

// ==========================================
// 4. SUBJECT MODEL
// ==========================================
const SubjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Faculty User ID
  semester: { type: Number, required: true }
});

// ==========================================
// 5. HOSTEL MODEL
// ==========================================
const HostelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Boys', 'Girls', 'Co-Ed'], required: true },
  totalRooms: { type: Number, required: true },
  roomsOccupied: { type: Number, default: 0 },
  rentPerSemester: { type: Number, required: true }
});

// ==========================================
// 6. TRANSPORT MODEL
// ==========================================
const TransportSchema = new mongoose.Schema({
  routeCode: { type: String, required: true, unique: true },
  vehicleNumber: { type: String, required: true },
  driverName: { type: String, required: true },
  driverContact: { type: String, required: true },
  stops: [{ type: String }],
  farePerSemester: { type: Number, required: true }
});

// ==========================================
// 7. STUDENT PROFILE MODEL
// ==========================================
const StudentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rollNumber: { type: String, required: true, unique: true },
  enrollmentNumber: { type: String, required: true, unique: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  semester: { type: Number, required: true, default: 1 },
  hostel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel' },
  hostelRoom: { type: String, default: '' },
  transport: { type: mongoose.Schema.Types.ObjectId, ref: 'Transport' },
  transportStop: { type: String, default: '' },
  feeStatus: { type: String, enum: ['Paid', 'Partial', 'Unpaid'], default: 'Unpaid' },
  feeRecords: [{
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    status: { type: String, enum: ['Paid', 'Partial', 'Unpaid'], default: 'Unpaid' },
    dueDate: { type: Date, required: true },
    paymentDate: { type: Date },
    transactionId: { type: String, default: '' }
  }],
  libraryCard: { type: String, default: '' }
});

// ==========================================
// 8. FACULTY PROFILE MODEL
// ==========================================
const FacultySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  employeeId: { type: String, required: true, unique: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  designation: { type: String, required: true },
  specialization: { type: String, default: '' }
});

// ==========================================
// 9. TIMETABLE MODEL
// ==========================================
const TimetableSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  semester: { type: Number, required: true },
  day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], required: true },
  slots: [{
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    time: { type: String, required: true }, // e.g., "09:00 AM - 10:00 AM"
    classroom: { type: String, required: true }
  }]
});

// ==========================================
// 10. EXAMINATION MODEL
// ==========================================
const ExamSchema = new mongoose.Schema({
  title: { type: String, required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  semester: { type: Number, required: true },
  type: { type: String, enum: ['Internal', 'Semester-End', 'Practical'], required: true },
  schedule: [{
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true }, // e.g., "10:00 AM - 01:00 PM"
    classroom: { type: String, required: true }
  }],
  maxMarks: { type: Number, required: true }
});

// ==========================================
// 11. MARKS / PERFORMANCE MODEL
// ==========================================
const GradeSchema = new mongoose.Schema({
  exam: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  marksObtained: { type: Number, required: true },
  remarks: { type: String, default: '' },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true } // Faculty User ID
});

// ==========================================
// 12. ATTENDANCE MODEL
// ==========================================
const AttendanceSchema = new mongoose.Schema({
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Faculty User ID
  date: { type: Date, default: Date.now },
  records: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    status: { type: String, enum: ['Present', 'Absent'], required: true }
  }],
  qrActive: { type: Boolean, default: false },
  qrToken: { type: String, default: '' } // Token for matching scanned code
});

// ==========================================
// 13. LIBRARY BOOK REGISTRY MODEL
// ==========================================
const LibrarySchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  totalCopies: { type: Number, required: true },
  availableCopies: { type: Number, required: true },
  issuedHistory: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    issueDate: { type: Date, default: Date.now },
    returnDate: { type: Date },
    status: { type: String, enum: ['Issued', 'Returned'], default: 'Issued' }
  }]
});

// ==========================================
// 14. NOTICE BOARD MODEL
// ==========================================
const NoticeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  audience: { type: String, enum: ['All', 'Faculty', 'Student'], default: 'All' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});

// ==========================================
// 15. PLACEMENT CELL MODEL
// ==========================================
const PlacementSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  jobTitle: { type: String, required: true },
  salaryPackage: { type: String, required: true }, // e.g., "12 LPA"
  eligibility: { type: String, required: true }, // e.g., "CGPA > 7.5, CSE/ECE only"
  deadline: { type: Date, required: true },
  description: { type: String, default: '' },
  applicants: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    appliedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['Applied', 'Shortlisted', 'Placed', 'Rejected'], default: 'Applied' }
  }]
});

// ==========================================
// 16. COMPLAINTS MODEL
// ==========================================
const ComplaintSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  category: { type: String, enum: ['Academics', 'Hostel', 'Transport', 'Fee', 'Others'], required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Resolved'], default: 'Pending' },
  resolution: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

// ==========================================
// 17. AUDIT LOGS MODEL
// ==========================================
const AuditLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Action performed by user
  action: { type: String, required: true }, // e.g., "USER_LOGIN", "STUDENT_UPDATED"
  details: { type: String, required: true },
  ipAddress: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

// Compile and Export Models
const User = mongoose.model('User', UserSchema);
const Department = mongoose.model('Department', DepartmentSchema);
const Course = mongoose.model('Course', CourseSchema);
const Subject = mongoose.model('Subject', SubjectSchema);
// ==========================================
// 18. NOTES MODEL
// ==========================================
const NoteSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Faculty User ID
  fileUrl: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

// ==========================================
// 19. ASSIGNMENTS MODEL
// ==========================================
const AssignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Faculty User ID
  dueDate: { type: Date, required: true },
  maxMarks: { type: Number, required: true },
  submissions: [{
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    submittedAt: { type: Date, default: Date.now },
    fileUrl: { type: String, default: '' },
    marksObtained: { type: Number, default: -1 }, // -1 means un-graded
    feedback: { type: String, default: '' }
  }],
  createdAt: { type: Date, default: Date.now }
});

const Hostel = mongoose.model('Hostel', HostelSchema);
const Transport = mongoose.model('Transport', TransportSchema);
const Student = mongoose.model('Student', StudentSchema);
const Faculty = mongoose.model('Faculty', FacultySchema);
const Timetable = mongoose.model('Timetable', TimetableSchema);
const Exam = mongoose.model('Exam', ExamSchema);
const Grade = mongoose.model('Grade', GradeSchema);
const Attendance = mongoose.model('Attendance', AttendanceSchema);
const Library = mongoose.model('Library', LibrarySchema);
const Notice = mongoose.model('Notice', NoticeSchema);
const Placement = mongoose.model('Placement', PlacementSchema);
const Complaint = mongoose.model('Complaint', ComplaintSchema);
const AuditLog = mongoose.model('AuditLog', AuditLogSchema);
const Note = mongoose.model('Note', NoteSchema);
const Assignment = mongoose.model('Assignment', AssignmentSchema);

module.exports = {
  User,
  Department,
  Course,
  Subject,
  Hostel,
  Transport,
  Student,
  Faculty,
  Timetable,
  Exam,
  Grade,
  Attendance,
  Library,
  Notice,
  Placement,
  Complaint,
  AuditLog,
  Note,
  Assignment
};

