const bcrypt = require('bcryptjs');
const {
  User,
  Student,
  Faculty,
  Department,
  Course,
  Subject,
  Hostel,
  Transport,
  Notice,
  Placement,
  AuditLog,
  Fee
} = require('../models/Schemas');

// Helper: Log actions in audit log
const logAction = async (userId, action, details) => {
  try {
    await AuditLog.create({ user: userId, action, details });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
};

// ==========================================
// 1. DASHBOARD ANALYTICS
// ==========================================
const getStats = async (req, res, next) => {
  try {
    const studentCount = await Student.countDocuments();
    const facultyCount = await Faculty.countDocuments();
    const departmentCount = await Department.countDocuments();
    const courseCount = await Course.countDocuments();
    const noticeCount = await Notice.countDocuments();

    // Financial calculations
    const students = await Student.find({}, 'feeRecords');
    let totalAssigned = 0;
    let totalCollected = 0;
    students.forEach(std => {
      std.feeRecords.forEach(rec => {
        totalAssigned += rec.amount;
        totalCollected += rec.paidAmount;
      });
    });
    const totalPending = totalAssigned - totalCollected;

    // Hostel calculations
    const hostels = await Hostel.find({});
    let totalRooms = 0;
    let roomsOccupied = 0;
    hostels.forEach(h => {
      totalRooms += h.totalRooms;
      roomsOccupied += h.roomsOccupied;
    });

    // Transport calculations
    const routes = await Transport.find({});
    const totalRoutes = routes.length;

    // Recent activities
    const recentNotices = await Notice.find({}).sort({ createdAt: -1 }).limit(5);
    const recentLogs = await AuditLog.find({}).populate('user', 'name role').sort({ createdAt: -1 }).limit(5);

    res.json({
      success: true,
      stats: {
        studentCount,
        facultyCount,
        departmentCount,
        courseCount,
        noticeCount,
        finances: {
          totalAssigned,
          totalCollected,
          totalPending
        },
        hostel: {
          totalRooms,
          roomsOccupied,
          occupancyRate: totalRooms > 0 ? Math.round((roomsOccupied / totalRooms) * 100) : 0
        },
        transport: {
          totalRoutes
        },
        recentNotices,
        recentLogs
      }
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 2. DEPARTMENT CRUD
// ==========================================
const createDepartment = async (req, res, next) => {
  const { name, code, description } = req.body;
  try {
    const dept = await Department.create({ name, code, description });
    await logAction(req.user._id, 'CREATE_DEPT', `Created department ${code}`);
    res.status(201).json({ success: true, department: dept });
  } catch (error) {
    next(error);
  }
};

const getDepartments = async (req, res, next) => {
  try {
    const depts = await Department.find({});
    res.json({ success: true, departments: depts });
  } catch (error) {
    next(error);
  }
};

const updateDepartment = async (req, res, next) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logAction(req.user._id, 'UPDATE_DEPT', `Updated department ${dept.code}`);
    res.json({ success: true, department: dept });
  } catch (error) {
    next(error);
  }
};

const deleteDepartment = async (req, res, next) => {
  try {
    const dept = await Department.findByIdAndDelete(req.params.id);
    await logAction(req.user._id, 'DELETE_DEPT', `Deleted department ${dept.code}`);
    res.json({ success: true, message: 'Department deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 3. COURSE CRUD
// ==========================================
const createCourse = async (req, res, next) => {
  const { name, code, department, durationYears } = req.body;
  try {
    const course = await Course.create({ name, code, department, durationYears });
    await logAction(req.user._id, 'CREATE_COURSE', `Created course ${code}`);
    res.status(201).json({ success: true, course });
  } catch (error) {
    next(error);
  }
};

const getCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({}).populate('department');
    res.json({ success: true, courses });
  } catch (error) {
    next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logAction(req.user._id, 'UPDATE_COURSE', `Updated course ${course.code}`);
    res.json({ success: true, course });
  } catch (error) {
    next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    await logAction(req.user._id, 'DELETE_COURSE', `Deleted course ${course.code}`);
    res.json({ success: true, message: 'Course deleted' });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 4. SUBJECT CRUD
// ==========================================
const createSubject = async (req, res, next) => {
  const { name, code, course, faculty, semester } = req.body;
  try {
    const sub = await Subject.create({ name, code, course, faculty, semester });
    await logAction(req.user._id, 'CREATE_SUBJECT', `Created subject ${code}`);
    res.status(201).json({ success: true, subject: sub });
  } catch (error) {
    next(error);
  }
};

const getSubjects = async (req, res, next) => {
  try {
    const subs = await Subject.find({}).populate('course').populate('faculty', 'name email');
    res.json({ success: true, subjects: subs });
  } catch (error) {
    next(error);
  }
};

const updateSubject = async (req, res, next) => {
  try {
    const sub = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logAction(req.user._id, 'UPDATE_SUBJECT', `Updated subject ${sub.code}`);
    res.json({ success: true, subject: sub });
  } catch (error) {
    next(error);
  }
};

const deleteSubject = async (req, res, next) => {
  try {
    const sub = await Subject.findByIdAndDelete(req.params.id);
    await logAction(req.user._id, 'DELETE_SUBJECT', `Deleted subject ${sub.code}`);
    res.json({ success: true, message: 'Subject deleted' });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 5. FACULTY CRUD
// ==========================================
const createFaculty = async (req, res, next) => {
  const { name, email, password, employeeId, department, designation, specialization } = req.body;
  try {
    // Generate default pass hash
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'faculty123', salt);

    // Create main user record
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'faculty'
    });

    // Create profile
    const profile = await Faculty.create({
      user: user._id,
      employeeId,
      department,
      designation,
      specialization
    });

    await logAction(req.user._id, 'CREATE_FACULTY', `Created faculty account ${employeeId}`);
    res.status(201).json({ success: true, user, profile });
  } catch (error) {
    next(error);
  }
};

const getFaculty = async (req, res, next) => {
  try {
    const list = await Faculty.find({}).populate('user', '-password').populate('department');
    res.json({ success: true, faculty: list });
  } catch (error) {
    next(error);
  }
};

const updateFaculty = async (req, res, next) => {
  const { name, email, designation, specialization, department } = req.body;
  try {
    const profile = await Faculty.findById(req.params.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Faculty not found' });

    // Update User model
    await User.findByIdAndUpdate(profile.user, { name, email });
    
    // Update Faculty model
    profile.designation = designation || profile.designation;
    profile.specialization = specialization || profile.specialization;
    profile.department = department || profile.department;
    await profile.save();

    await logAction(req.user._id, 'UPDATE_FACULTY', `Updated faculty account ${profile.employeeId}`);
    res.json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

const deleteFaculty = async (req, res, next) => {
  try {
    const profile = await Faculty.findByIdAndDelete(req.params.id);
    if (profile) {
      await User.findByIdAndDelete(profile.user);
      await logAction(req.user._id, 'DELETE_FACULTY', `Deleted faculty account ${profile.employeeId}`);
    }
    res.json({ success: true, message: 'Faculty deleted' });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 6. STUDENT CRUD
// ==========================================
const createStudent = async (req, res, next) => {
  const {
    name,
    email,
    password,
    rollNumber,
    enrollmentNumber,
    department,
    course,
    semester,
    hostel,
    hostelRoom,
    transport,
    transportStop,
    libraryCard
  } = req.body;

  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'student123', salt);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'student'
    });

    // Calculate tuition fee based on department/course defaults (standardized mockup fees)
    const baseFee = 50000; 
    let feeRecords = [{
      title: 'Tuition & Admission Fee (Sem 1)',
      amount: baseFee,
      paidAmount: 0,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days due
    }];

    // Add hostel rent if assigned
    if (hostel) {
      const hRecord = await Hostel.findById(hostel);
      if (hRecord) {
        feeRecords.push({
          title: `Hostel Rent - ${hRecord.name}`,
          amount: hRecord.rentPerSemester,
          paidAmount: 0,
          dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
        });
        hRecord.roomsOccupied += 1;
        await hRecord.save();
      }
    }

    // Add transport fare if assigned
    if (transport) {
      const tRecord = await Transport.findById(transport);
      if (tRecord) {
        feeRecords.push({
          title: `Transport Fare (Route ${tRecord.routeCode})`,
          amount: tRecord.farePerSemester,
          paidAmount: 0,
          dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
        });
      }
    }

    const profile = await Student.create({
      user: user._id,
      rollNumber,
      enrollmentNumber,
      department,
      course,
      semester: semester || 1,
      hostel,
      hostelRoom,
      transport,
      transportStop,
      feeRecords,
      libraryCard
    });

    await logAction(req.user._id, 'CREATE_STUDENT', `Created student profile ${rollNumber}`);
    res.status(201).json({ success: true, user, profile });
  } catch (error) {
    next(error);
  }
};

const getStudents = async (req, res, next) => {
  try {
    const list = await Student.find({})
      .populate('user', '-password')
      .populate('department')
      .populate('course')
      .populate('hostel')
      .populate('transport');
    res.json({ success: true, students: list });
  } catch (error) {
    next(error);
  }
};

const updateStudent = async (req, res, next) => {
  const { name, email, department, course, semester, hostel, hostelRoom, transport, transportStop, libraryCard, feeStatus } = req.body;
  try {
    const profile = await Student.findById(req.params.id);
    if (!profile) return res.status(404).json({ success: false, message: 'Student not found' });

    // Update User model details
    await User.findByIdAndUpdate(profile.user, { name, email });

    // Adjust hostel occupant counts if hostel is modified
    if (hostel && String(profile.hostel) !== String(hostel)) {
      if (profile.hostel) {
        await Hostel.findByIdAndUpdate(profile.hostel, { $inc: { roomsOccupied: -1 } });
      }
      await Hostel.findByIdAndUpdate(hostel, { $inc: { roomsOccupied: 1 } });
    }

    profile.department = department || profile.department;
    profile.course = course || profile.course;
    profile.semester = semester || profile.semester;
    profile.hostel = hostel;
    profile.hostelRoom = hostelRoom || profile.hostelRoom;
    profile.transport = transport;
    profile.transportStop = transportStop || profile.transportStop;
    profile.libraryCard = libraryCard || profile.libraryCard;
    if (feeStatus) profile.feeStatus = feeStatus;

    await profile.save();
    await logAction(req.user._id, 'UPDATE_STUDENT', `Updated student profile ${profile.rollNumber}`);

    res.json({ success: true, profile });
  } catch (error) {
    next(error);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const profile = await Student.findByIdAndDelete(req.params.id);
    if (profile) {
      // Free up hostel space
      if (profile.hostel) {
        await Hostel.findByIdAndUpdate(profile.hostel, { $inc: { roomsOccupied: -1 } });
      }
      await User.findByIdAndDelete(profile.user);
      await logAction(req.user._id, 'DELETE_STUDENT', `Deleted student profile ${profile.rollNumber}`);
    }
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 7. HOSTEL CRUD
// ==========================================
const createHostel = async (req, res, next) => {
  try {
    const h = await Hostel.create(req.body);
    await logAction(req.user._id, 'CREATE_HOSTEL', `Created hostel block ${h.name}`);
    res.status(201).json({ success: true, hostel: h });
  } catch (error) {
    next(error);
  }
};

const getHostels = async (req, res, next) => {
  try {
    const hostels = await Hostel.find({});
    res.json({ success: true, hostels });
  } catch (error) {
    next(error);
  }
};

const updateHostel = async (req, res, next) => {
  try {
    const h = await Hostel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logAction(req.user._id, 'UPDATE_HOSTEL', `Updated hostel ${h.name}`);
    res.json({ success: true, hostel: h });
  } catch (error) {
    next(error);
  }
};

const deleteHostel = async (req, res, next) => {
  try {
    const h = await Hostel.findByIdAndDelete(req.params.id);
    await logAction(req.user._id, 'DELETE_HOSTEL', `Deleted hostel ${h.name}`);
    res.json({ success: true, message: 'Hostel deleted' });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 8. TRANSPORT CRUD
// ==========================================
const createTransport = async (req, res, next) => {
  try {
    const t = await Transport.create(req.body);
    await logAction(req.user._id, 'CREATE_ROUTE', `Created transport route ${t.routeCode}`);
    res.status(201).json({ success: true, transport: t });
  } catch (error) {
    next(error);
  }
};

const getTransports = async (req, res, next) => {
  try {
    const transport = await Transport.find({});
    res.json({ success: true, transport });
  } catch (error) {
    next(error);
  }
};

const updateTransport = async (req, res, next) => {
  try {
    const t = await Transport.findByIdAndUpdate(req.params.id, req.body, { new: true });
    await logAction(req.user._id, 'UPDATE_ROUTE', `Updated transport route ${t.routeCode}`);
    res.json({ success: true, transport: t });
  } catch (error) {
    next(error);
  }
};

const deleteTransport = async (req, res, next) => {
  try {
    const t = await Transport.findByIdAndDelete(req.params.id);
    await logAction(req.user._id, 'DELETE_ROUTE', `Deleted transport route ${t.routeCode}`);
    res.json({ success: true, message: 'Route deleted' });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 9. PLACEMENT CELL
// ==========================================
const createPlacement = async (req, res, next) => {
  try {
    const job = await Placement.create(req.body);
    await logAction(req.user._id, 'CREATE_PLACEMENT', `Announced placement drive at ${job.companyName}`);
    res.status(201).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

const getPlacements = async (req, res, next) => {
  try {
    const jobs = await Placement.find({}).populate('applicants.student');
    res.json({ success: true, placements: jobs });
  } catch (error) {
    next(error);
  }
};

const updatePlacementStatus = async (req, res, next) => {
  const { studentId, status } = req.body;
  try {
    const job = await Placement.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Placement not found' });

    const applicant = job.applicants.find(a => String(a.student) === String(studentId));
    if (applicant) {
      applicant.status = status;
      await job.save();
    }
    res.json({ success: true, placement: job });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 10. NOTICES
// ==========================================
const createNotice = async (req, res, next) => {
  const { title, content, audience } = req.body;
  try {
    const notice = await Notice.create({
      title,
      content,
      audience,
      createdBy: req.user._id
    });
    await logAction(req.user._id, 'CREATE_NOTICE', `Published notice: ${title}`);

    // Emit Socket.io real-time notice event
    if (req.io) {
      if (audience === 'All') {
        req.io.emit('new_notice', notice);
      } else if (audience === 'Faculty') {
        req.io.to('faculties').emit('new_notice', notice);
      } else if (audience === 'Student') {
        req.io.to('students').emit('new_notice', notice);
      }
    }

    res.status(201).json({ success: true, notice });
  } catch (error) {
    next(error);
  }
};

const getNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find({}).populate('createdBy', 'name role').sort({ createdAt: -1 });
    res.json({ success: true, notices });
  } catch (error) {
    next(error);
  }
};

const deleteNotice = async (req, res, next) => {
  try {
    const n = await Notice.findByIdAndDelete(req.params.id);
    await logAction(req.user._id, 'DELETE_NOTICE', `Deleted notice: ${n ? n.title : ''}`);
    res.json({ success: true, message: 'Notice removed' });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 11. AUDIT LOGS
// ==========================================
const getAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find({}).populate('user', 'name email role').sort({ createdAt: -1 });
    res.json({ success: true, logs });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
  createDepartment,
  getDepartments,
  updateDepartment,
  deleteDepartment,
  createCourse,
  getCourses,
  updateCourse,
  deleteCourse,
  createSubject,
  getSubjects,
  updateSubject,
  deleteSubject,
  createFaculty,
  getFaculty,
  updateFaculty,
  deleteFaculty,
  createStudent,
  getStudents,
  updateStudent,
  deleteStudent,
  createHostel,
  getHostels,
  updateHostel,
  deleteHostel,
  createTransport,
  getTransports,
  updateTransport,
  deleteTransport,
  createPlacement,
  getPlacements,
  updatePlacementStatus,
  createNotice,
  getNotices,
  deleteNotice,
  getAuditLogs
};
