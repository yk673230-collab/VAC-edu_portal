require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const {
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
} = require('../models/Schemas');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/edusync-erp';

const seedDatabase = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGO_URI);
    console.log('Database connected successfully.');

    // Clear all existing data
    console.log('Clearing database tables...');
    await User.deleteMany({});
    await Department.deleteMany({});
    await Course.deleteMany({});
    await Subject.deleteMany({});
    await Hostel.deleteMany({});
    await Transport.deleteMany({});
    await Student.deleteMany({});
    await Faculty.deleteMany({});
    await Timetable.deleteMany({});
    await Exam.deleteMany({});
    await Grade.deleteMany({});
    await Attendance.deleteMany({});
    await Library.deleteMany({});
    await Notice.deleteMany({});
    await Placement.deleteMany({});
    await Complaint.deleteMany({});
    await AuditLog.deleteMany({});
    await Note.deleteMany({});
    await Assignment.deleteMany({});
    console.log('Database cleared.');

    // Hash passwords
    console.log('Generating password hashes...');
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    const facultyPassword = await bcrypt.hash('Faculty@123', salt);
    const studentPassword = await bcrypt.hash('Student@123', salt);

    // 1. Create Users
    console.log('Creating users...');
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin@edusync.com',
      password: adminPassword,
      role: 'admin'
    });

    const facultyUser1 = await User.create({
      name: 'Dr. Sarah Jenkins',
      email: 'faculty1@edusync.com',
      password: facultyPassword,
      role: 'faculty'
    });

    const facultyUser2 = await User.create({
      name: 'Prof. Alan Turing',
      email: 'faculty2@edusync.com',
      password: facultyPassword,
      role: 'faculty'
    });

    const facultyUser3 = await User.create({
      name: 'Dr. Grace Hopper',
      email: 'faculty3@edusync.com',
      password: facultyPassword,
      role: 'faculty'
    });

    const studentUser1 = await User.create({
      name: 'Johnathan Doe',
      email: 'student1@edusync.com',
      password: studentPassword,
      role: 'student'
    });

    const studentUser2 = await User.create({
      name: 'Jane Smith',
      email: 'student2@edusync.com',
      password: studentPassword,
      role: 'student'
    });

    const studentUser3 = await User.create({
      name: 'Bob Johnson',
      email: 'student3@edusync.com',
      password: studentPassword,
      role: 'student'
    });

    // 2. Create Facilities
    console.log('Creating hostels and transport services...');
    const boyHostel = await Hostel.create({
      name: 'Vinci Hall (Block A)',
      type: 'Boys',
      totalRooms: 100,
      roomsOccupied: 2,
      rentPerSemester: 22000
    });

    const girlHostel = await Hostel.create({
      name: 'Curie Hostel (Block B)',
      type: 'Girls',
      totalRooms: 100,
      roomsOccupied: 1,
      rentPerSemester: 22000
    });

    const transportRoute = await Transport.create({
      routeCode: 'RT-05',
      vehicleNumber: 'KA-51-MD-9821',
      driverName: 'Ramesh Kumar',
      driverContact: '+91 98765 43210',
      stops: ['Electronic City', 'Silk Board', 'HSR Layout', 'College Campus'],
      farePerSemester: 8500
    });

    // 3. Create Department
    console.log('Creating departments...');
    const cseDept = await Department.create({
      name: 'Computer Science & Engineering',
      code: 'CSE',
      description: 'Department of Computer Science and Engineering'
    });

    const eceDept = await Department.create({
      name: 'Electronics & Communication',
      code: 'ECE',
      description: 'Department of Electronics Engineering'
    });

    // 4. Create Course
    console.log('Creating courses...');
    const btechCse = await Course.create({
      name: 'Bachelor of Technology in Computer Science',
      code: 'BTECH-CSE',
      department: cseDept._id,
      durationYears: 4
    });

    // 5. Create Subjects
    console.log('Creating subjects...');
    const dsaSubject = await Subject.create({
      name: 'Data Structures & Algorithms',
      code: 'CSE-301',
      course: btechCse._id,
      faculty: facultyUser1._id,
      semester: 3
    });

    const webDevSubject = await Subject.create({
      name: 'Full Stack Web Development',
      code: 'CSE-302',
      course: btechCse._id,
      faculty: facultyUser2._id,
      semester: 3
    });

    const mathSubject = await Subject.create({
      name: 'Discrete Mathematics',
      code: 'MTH-303',
      course: btechCse._id,
      faculty: facultyUser3._id,
      semester: 3
    });

    // 6. Create Profiles
    console.log('Creating profiles...');
    const fProfile1 = await Faculty.create({
      user: facultyUser1._id,
      employeeId: 'EMP-10201',
      department: cseDept._id,
      designation: 'Professor',
      specialization: 'Data Structures & Algorithms'
    });

    const fProfile2 = await Faculty.create({
      user: facultyUser2._id,
      employeeId: 'EMP-10202',
      department: cseDept._id,
      designation: 'Assistant Professor',
      specialization: 'Full Stack Architectures'
    });

    const fProfile3 = await Faculty.create({
      user: facultyUser3._id,
      employeeId: 'EMP-10203',
      department: cseDept._id,
      designation: 'Senior Lecturer',
      specialization: 'Discrete Mathematics'
    });

    const studentProfile1 = await Student.create({
      user: studentUser1._id,
      rollNumber: 'CS-2024-001',
      enrollmentNumber: 'ENR-2024-001',
      department: cseDept._id,
      course: btechCse._id,
      semester: 3,
      hostel: boyHostel._id,
      hostelRoom: '304-A',
      transport: transportRoute._id,
      transportStop: 'Electronic City',
      libraryCard: 'LIB-CS-2024-001',
      feeStatus: 'Partial',
      feeRecords: [
        {
          title: 'Tuition Fee (Semester 3)',
          amount: 60000,
          paidAmount: 60000,
          status: 'Paid',
          dueDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          paymentDate: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
          transactionId: 'TXN-902930219'
        },
        {
          title: 'Hostel Rent (Vinci Hall)',
          amount: 22000,
          paidAmount: 22000,
          status: 'Paid',
          dueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          paymentDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
          transactionId: 'TXN-902980182'
        },
        {
          title: 'Examination Fee (Sem 3)',
          amount: 2500,
          paidAmount: 0,
          status: 'Unpaid',
          dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
        }
      ]
    });

    const studentProfile2 = await Student.create({
      user: studentUser2._id,
      rollNumber: 'CS-2024-002',
      enrollmentNumber: 'ENR-2024-002',
      department: cseDept._id,
      course: btechCse._id,
      semester: 3,
      hostel: girlHostel._id,
      hostelRoom: '202-B',
      transport: transportRoute._id,
      transportStop: 'Silk Board',
      libraryCard: 'LIB-CS-2024-002',
      feeStatus: 'Paid',
      feeRecords: [
        {
          title: 'Tuition Fee (Semester 3)',
          amount: 60000,
          paidAmount: 60000,
          status: 'Paid',
          dueDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          paymentDate: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
          transactionId: 'TXN-902930220'
        },
        {
          title: 'Hostel Rent (Curie Hostel)',
          amount: 22000,
          paidAmount: 22000,
          status: 'Paid',
          dueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          paymentDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          transactionId: 'TXN-902980183'
        }
      ]
    });

    const studentProfile3 = await Student.create({
      user: studentUser3._id,
      rollNumber: 'CS-2024-003',
      enrollmentNumber: 'ENR-2024-003',
      department: cseDept._id,
      course: btechCse._id,
      semester: 3,
      hostel: boyHostel._id,
      hostelRoom: '105-A',
      transport: null,
      libraryCard: 'LIB-CS-2024-003',
      feeStatus: 'Unpaid',
      feeRecords: [
        {
          title: 'Tuition Fee (Semester 3)',
          amount: 60000,
          paidAmount: 0,
          status: 'Unpaid',
          dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
        }
      ]
    });

    // 7. Timetable
    console.log('Creating timetables...');
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    for (const day of days) {
      await Timetable.create({
        course: btechCse._id,
        semester: 3,
        day,
        slots: [
          { subject: dsaSubject._id, time: '09:00 AM - 10:30 AM', classroom: 'Room 301' },
          { subject: webDevSubject._id, time: '11:00 AM - 12:30 PM', classroom: 'Lab 4' },
          { subject: mathSubject._id, time: '02:00 PM - 03:30 PM', classroom: 'Room 205' }
        ]
      });
    }

    // 8. Notices
    console.log('Creating notices...');
    await Notice.create({
      title: 'Welcome to EduSync ERP Portal!',
      content: 'We are thrilled to launch the new EduSync ERP. Explore fee payments, check class schedules, and review grades online.',
      audience: 'All',
      createdBy: adminUser._id
    });

    await Notice.create({
      title: 'Assignment Submissions Guidelines',
      content: 'All assignments uploaded by faculty members must be submitted directly through the student portal before deadlines.',
      audience: 'Student',
      createdBy: facultyUser1._id
    });

    await Notice.create({
      title: 'Faculty Assessment Roster Meeting',
      content: 'Dear faculty members, the review meeting for grading guidelines is scheduled for Monday at 4:00 PM in the Conference Hall.',
      audience: 'Faculty',
      createdBy: adminUser._id
    });

    // 9. Library Books
    console.log('Creating library books registry...');
    await Library.create({
      title: 'Introduction to Algorithms (CLRS)',
      author: 'Thomas H. Cormen',
      isbn: '9780262033848',
      category: 'Computer Science',
      totalCopies: 10,
      availableCopies: 9,
      issuedHistory: [
        {
          student: studentProfile1._id,
          issueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          status: 'Issued'
        }
      ]
    });

    await Library.create({
      title: 'Eloquent JavaScript',
      author: 'Marijn Haverbeke',
      isbn: '9781593279509',
      category: 'Web Development',
      totalCopies: 5,
      availableCopies: 5,
      issuedHistory: []
    });

    // 10. Placements
    console.log('Announcing placements...');
    await Placement.create({
      companyName: 'Google India',
      jobTitle: 'Associate Software Engineer',
      salaryPackage: '32.5 LPA',
      eligibility: 'CGPA >= 8.0, No active backlogs',
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      description: 'Join the Google Core Infrastructure Team. Role involves developing large-scale distributed systems and tools.',
      applicants: [
        { student: studentProfile1._id, status: 'Shortlisted' },
        { student: studentProfile2._id, status: 'Applied' }
      ]
    });

    await Placement.create({
      companyName: 'Microsoft Corporation',
      jobTitle: 'Software Engineering Intern',
      salaryPackage: '18 LPA (FTE: 44 LPA)',
      eligibility: 'Open to B.Tech 3rd/4th Year CSE/IT',
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      description: 'Internship opportunity for Summer 2026. Focuses on Azure cloud services scaling and security models.',
      applicants: [
        { student: studentProfile1._id, status: 'Applied' }
      ]
    });

    // 11. Complaints
    console.log('Creating complaints...');
    await Complaint.create({
      student: studentProfile1._id,
      category: 'Hostel',
      title: 'Wi-Fi connection issues on 3rd Floor Vinci Hall',
      description: 'The Wi-Fi router on the 3rd floor block A of Vinci Hall disconnects frequently and has very slow speeds in the evening.',
      status: 'Pending'
    });

    await Complaint.create({
      student: studentProfile2._id,
      category: 'Academics',
      title: 'Missing grades update for mid-term DSA',
      description: 'My grades for mid-term examination of DSA are not visible in my grade card.',
      status: 'Resolved',
      resolution: 'Grades have been synchronized with the faculty database.'
    });

    // 12. Exams & Grades
    console.log('Creating examinations and grades...');
    const midTermExam = await Exam.create({
      title: 'Mid-Semester Examinations 2026',
      course: btechCse._id,
      semester: 3,
      type: 'Internal',
      schedule: [
        { subject: dsaSubject._id, date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), time: '10:00 AM - 12:00 PM', classroom: 'Examination Hall' },
        { subject: webDevSubject._id, date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), time: '10:00 AM - 12:00 PM', classroom: 'Examination Hall' },
        { subject: mathSubject._id, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), time: '10:00 AM - 12:00 PM', classroom: 'Examination Hall' }
      ],
      maxMarks: 50
    });

    await Grade.create({
      exam: midTermExam._id,
      subject: dsaSubject._id,
      student: studentProfile1._id,
      marksObtained: 42,
      remarks: 'Excellent analysis, minor code syntax warning in problem 3.',
      recordedBy: facultyUser1._id
    });

    await Grade.create({
      exam: midTermExam._id,
      subject: webDevSubject._id,
      student: studentProfile1._id,
      marksObtained: 47,
      remarks: 'Fabulous full stack design in the practical section.',
      recordedBy: facultyUser2._id
    });

    await Grade.create({
      exam: midTermExam._id,
      subject: dsaSubject._id,
      student: studentProfile2._id,
      marksObtained: 45,
      remarks: 'Perfect logic flow.',
      recordedBy: facultyUser1._id
    });

    // 13. Attendance records
    console.log('Logging attendances...');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 1; i <= 5; i++) {
      const classDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);

      // DSA
      await Attendance.create({
        subject: dsaSubject._id,
        faculty: facultyUser1._id,
        date: classDate,
        records: [
          { student: studentProfile1._id, status: i % 3 === 0 ? 'Absent' : 'Present' },
          { student: studentProfile2._id, status: 'Present' },
          { student: studentProfile3._id, status: 'Present' }
        ]
      });

      // Web Dev
      await Attendance.create({
        subject: webDevSubject._id,
        faculty: facultyUser2._id,
        date: classDate,
        records: [
          { student: studentProfile1._id, status: 'Present' },
          { student: studentProfile2._id, status: i % 4 === 0 ? 'Absent' : 'Present' },
          { student: studentProfile3._id, status: 'Present' }
        ]
      });
    }

    // 14. Notes and Assignments
    console.log('Creating course uploads...');
    await Note.create({
      title: 'Module 1: Asymptotic Notations & Complexities',
      description: 'Covers Big-O, Omega, and Theta notations with detailed proof examples.',
      subject: dsaSubject._id,
      faculty: facultyUser1._id,
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
    });

    await Note.create({
      title: 'Node.js & Express Architecture',
      description: 'Understanding Event Loop, Event Emitters, Streams, and Router setups.',
      subject: webDevSubject._id,
      faculty: facultyUser2._id,
      fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
    });

    await Assignment.create({
      title: 'Binary Tree Traversals and Inversions',
      description: 'Write solutions to invert a binary tree and return traversals outputs.',
      subject: dsaSubject._id,
      faculty: facultyUser1._id,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      maxMarks: 20,
      submissions: [
        {
          student: studentProfile1._id,
          submittedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          fileUrl: 'https://github.com/johnathan-doe/dsa-binary-trees.pdf',
          marksObtained: 18,
          feedback: 'Very clean execution, keep it up!'
        },
        {
          student: studentProfile2._id,
          submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          fileUrl: 'https://github.com/jane-smith/dsa-inversion.pdf',
          marksObtained: -1,
          feedback: ''
        }
      ]
    });

    await AuditLog.create({
      user: adminUser._id,
      action: 'SYSTEM_SEED',
      details: 'Database seeded successfully with production parameters.'
    });

    console.log('Seed database completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed database failed with error:', error);
    process.exit(1);
  }
};

seedDatabase();
