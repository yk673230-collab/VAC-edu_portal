const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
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
} = require('../controllers/adminController');

// All admin routes must be authenticated and authorized
router.use(protect);
router.use(authorize('admin'));

// Stats
router.get('/stats', getStats);

// Department
router.route('/departments')
  .post(createDepartment)
  .get(getDepartments);
router.route('/departments/:id')
  .put(updateDepartment)
  .delete(deleteDepartment);

// Course
router.route('/courses')
  .post(createCourse)
  .get(getCourses);
router.route('/courses/:id')
  .put(updateCourse)
  .delete(deleteCourse);

// Subject
router.route('/subjects')
  .post(createSubject)
  .get(getSubjects);
router.route('/subjects/:id')
  .put(updateSubject)
  .delete(deleteSubject);

// Faculty
router.route('/faculty')
  .post(createFaculty)
  .get(getFaculty);
router.route('/faculty/:id')
  .put(updateFaculty)
  .delete(deleteFaculty);

// Student
router.route('/students')
  .post(createStudent)
  .get(getStudents);
router.route('/students/:id')
  .put(updateStudent)
  .delete(deleteStudent);

// Hostel
router.route('/hostels')
  .post(createHostel)
  .get(getHostels);
router.route('/hostels/:id')
  .put(updateHostel)
  .delete(deleteHostel);

// Transport
router.route('/transport')
  .post(createTransport)
  .get(getTransports);
router.route('/transport/:id')
  .put(updateTransport)
  .delete(deleteTransport);

// Placements
router.route('/placements')
  .post(createPlacement)
  .get(getPlacements);
router.route('/placements/:id/status')
  .put(updatePlacementStatus);

// Notices
router.route('/notices')
  .post(createNotice)
  .get(getNotices);
router.route('/notices/:id')
  .delete(deleteNotice);

// Audit logs
router.get('/logs', getAuditLogs);

module.exports = router;
