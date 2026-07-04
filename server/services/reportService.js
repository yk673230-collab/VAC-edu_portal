const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// @desc    Generate PDF receipt for student fee payment
const generateFeeReceiptPDF = (student, feeRecord, stream) => {
  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(stream);

  // Logo & Header
  doc.fillColor('#4F46E5').fontSize(24).text('EDUSYNC ERP SYSTEM', 50, 50);
  doc.fillColor('#4B5563').fontSize(10).text('Official Fee Payment Receipt', 50, 80);
  
  // Horizontal Rule
  doc.moveTo(50, 95).lineTo(550, 95).strokeColor('#E5E7EB').stroke();

  // Invoice details
  doc.fillColor('#1F2937').fontSize(12).text('Invoice & Receipt Details', 50, 110, { underline: true });
  doc.fontSize(10)
     .text(`Transaction ID: ${feeRecord.transactionId || 'N/A'}`, 50, 130)
     .text(`Payment Date: ${feeRecord.paymentDate ? new Date(feeRecord.paymentDate).toLocaleDateString() : 'N/A'}`, 50, 145)
     .text(`Status: ${feeRecord.status.toUpperCase()}`, 50, 160);

  // Student Info
  doc.text('Issued To:', 300, 110, { underline: true });
  doc.text(`Name: ${student.user.name}`, 300, 130)
     .text(`Roll Number: ${student.rollNumber}`, 300, 145)
     .text(`Course: ${student.course ? student.course.name : 'N/A'}`, 300, 160);

  // Table
  const tableTop = 200;
  doc.moveTo(50, tableTop).lineTo(550, tableTop).strokeColor('#9CA3AF').stroke();
  
  doc.fontSize(10).fillColor('#1F2937')
     .text('Fee Head Description', 55, tableTop + 10)
     .text('Amount Due', 300, tableTop + 10, { width: 100, align: 'right' })
     .text('Amount Paid', 430, tableTop + 10, { width: 100, align: 'right' });

  doc.moveTo(50, tableTop + 25).lineTo(550, tableTop + 25).strokeColor('#E5E7EB').stroke();

  doc.text(feeRecord.title, 55, tableTop + 35)
     .text(`INR ${feeRecord.amount.toFixed(2)}`, 300, tableTop + 35, { width: 100, align: 'right' })
     .text(`INR ${feeRecord.paidAmount.toFixed(2)}`, 430, tableTop + 35, { width: 100, align: 'right' });

  const footerTop = tableTop + 60;
  doc.moveTo(50, footerTop).lineTo(550, footerTop).strokeColor('#E5E7EB').stroke();

  // Grand Total
  doc.fontSize(11).bold()
     .text('Total Collected:', 300, footerTop + 10, { width: 100, align: 'right' })
     .text(`INR ${feeRecord.paidAmount.toFixed(2)}`, 430, footerTop + 10, { width: 100, align: 'right' });

  // Footer notes
  doc.fontSize(8).fillColor('#9CA3AF')
     .text('This is a computer-generated fee receipt and does not require a physical signature.', 50, 400, { align: 'center' })
     .text('For queries, contact the Accounts Department.', 50, 415, { align: 'center' });

  doc.end();
};

// @desc    Generate PDF sheet for Student Attendance Summary
const generateAttendancePDF = (student, subjectRecords, stream) => {
  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(stream);

  doc.fillColor('#4F46E5').fontSize(22).text('EduSync ERP Attendance Report', 50, 50);
  doc.fillColor('#4B5563').fontSize(10).text(`Generated on ${new Date().toLocaleDateString()}`, 50, 75);

  doc.moveTo(50, 90).lineTo(550, 90).strokeColor('#E5E7EB').stroke();

  // Student info
  doc.fontSize(11).fillColor('#1F2937')
     .text(`Student Name: ${student.user.name}`, 50, 105)
     .text(`Roll Number: ${student.rollNumber}`, 50, 120)
     .text(`Course: ${student.course ? student.course.name : 'N/A'}`, 50, 135);

  // Table
  const tableTop = 170;
  doc.fontSize(10).fillColor('#4B5563')
     .text('Subject Code', 55, tableTop)
     .text('Subject Name', 160, tableTop)
     .text('Status / Percentage', 400, tableTop, { width: 120, align: 'right' });

  doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).strokeColor('#9CA3AF').stroke();

  let y = tableTop + 25;
  subjectRecords.forEach(rec => {
    doc.fillColor('#1F2937')
       .text(rec.code, 55, y)
       .text(rec.name, 160, y)
       .text(`${rec.percentage}%`, 400, y, { width: 120, align: 'right' });
    y += 20;
  });

  doc.end();
};

// @desc    Generate Excel spreadsheet of student marks for Faculty
const generateGradesExcel = async (subject, exam, gradesList) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Student Grades');

  worksheet.columns = [
    { header: 'Roll Number', key: 'rollNumber', width: 15 },
    { header: 'Student Name', key: 'studentName', width: 25 },
    { header: 'Subject Code', key: 'subjectCode', width: 15 },
    { header: 'Subject Name', key: 'subjectName', width: 25 },
    { header: 'Examination', key: 'examTitle', width: 20 },
    { header: 'Marks Obtained', key: 'marksObtained', width: 15 },
    { header: 'Max Marks', key: 'maxMarks', width: 15 },
    { header: 'Remarks', key: 'remarks', width: 30 }
  ];

  // Style Header
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' } };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: '4F46E5' }
  };

  gradesList.forEach(g => {
    worksheet.addRow({
      rollNumber: g.student.rollNumber,
      studentName: g.student.user ? g.student.user.name : 'N/A',
      subjectCode: subject.code,
      subjectName: subject.name,
      examTitle: exam.title,
      marksObtained: g.marksObtained,
      maxMarks: exam.maxMarks,
      remarks: g.remarks || ''
    });
  });

  return workbook;
};

module.exports = {
  generateFeeReceiptPDF,
  generateAttendancePDF,
  generateGradesExcel
};
