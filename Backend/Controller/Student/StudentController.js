const db = require("../../Model/dbConnect");

const addStudent = (req, res) => {
  try {
    const { student_id, name, email, class_id, phone, gender, address, dob, guardian_name, guardian_phone } = req.body;

    if (!student_id || !name || !email || !class_id) {
      return res.status(400).send({ message: "Student ID, Name, Email, Class required" });
    }

    const sql = `INSERT INTO students (student_id,name,email,class_id,phone,gender,address,dob,guardian_name,guardian_phone) VALUES (?,?,?,?,?,?,?,?,?,?)`;

    db.query(sql, [student_id, name, email, class_id, phone || null, gender || null, address || null, dob || null, guardian_name || null, guardian_phone || null], (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") return res.status(400).send({ message: "Student ID already exists" });
        return res.status(500).send(err);
      }

      const findTeachersSQL = `SELECT DISTINCT teacher_id FROM teacher_classes WHERE class_id = ?`;
      db.query(findTeachersSQL, [class_id], (err, teachers) => {
        if (err || teachers.length === 0) return res.send({ message: "Student Added Successfully" });
        
        const mappingSQL = `INSERT IGNORE INTO teacher_students (teacher_id, student_id) VALUES ${teachers.map(() => '(?, ?)').join(', ')}`;
        const values = teachers.flatMap(t => [t.teacher_id, student_id]);
        db.query(mappingSQL, values, (err) => {
          if (err) console.log("Mapping error:", err);
          res.send({ message: "Student Added Successfully" });
        });
      });
    });
  } catch (error) {
    res.status(500).send(error);
  }
};

const assignStudentToTeacher = (req, res) => {
  const { teacher_id, student_id } = req.body;
  if (!teacher_id || !student_id) return res.status(400).send({ message: "Teacher ID and Student ID required" });
  db.query("INSERT IGNORE INTO teacher_students (teacher_id, student_id) VALUES (?, ?)", [teacher_id, student_id], (err) => {
    if (err) return res.status(500).send(err);
    res.send({ message: "Student assigned to teacher successfully" });
  });
};

const getTeachersByClass = (req, res) => {
  db.query(`SELECT t.teacher_id, t.name, t.subject FROM teacher_classes tc JOIN teachers t ON tc.teacher_id = t.teacher_id WHERE tc.class_id = ?`, [req.params.class_id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
};

const getStudents = (req, res) => {
  db.query("SELECT * FROM students", (err, result) => {
    if (err) return res.status(500).send(err);
    res.send({ total: result.length, data: result });
  });
};

const updateStudent = (req, res) => {
  const { id } = req.params;
  const data = {
    name: req.body.name, email: req.body.email, class_id: req.body.class_id,
    phone: req.body.phone || null, gender: req.body.gender || null,
    address: req.body.address || null, dob: req.body.dob || null,
    guardian_name: req.body.guardian_name || null, guardian_phone: req.body.guardian_phone || null
  };
  if (!data.name || !data.email || !data.class_id) return res.status(400).send({ message: "Name, Email, Class required" });

  db.query("UPDATE students SET ? WHERE student_id=?", [data, id], (err) => {
    if (err) return res.status(500).send(err);
    res.send({ message: "Student Updated Successfully" });
  });
};

const deleteStudent = (req, res) => {
  db.query("DELETE FROM teacher_students WHERE student_id=?", [req.params.id], () => {
    db.query("DELETE FROM students WHERE student_id=?", [req.params.id], (err) => {
      if (err) return res.status(500).send(err);
      res.send({ message: "Student Deleted Successfully" });
    });
  });
};

const uploadStudentPhoto = (req, res) => {
  const { id } = req.params;
  if (!req.file) return res.status(400).send({ message: "No file uploaded" });
  db.query("UPDATE students SET photo=? WHERE student_id=?", [req.file.filename, id], (err) => {
    if (err) return res.status(500).send(err);
    res.send({ message: "Photo uploaded successfully" });
  });
};

const getStudentFees = (req, res) => {
  db.query("SELECT * FROM fees WHERE student_id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result || []);
  });
};

const markAttendance = (req, res) => {
  const { student_id, class_id, status } = req.body;
  db.query("INSERT INTO student_attendance (student_id, class_id, date, status) VALUES (?, ?, CURDATE(), ?)", [student_id, class_id, status], (err) => {
    if (err) return res.status(500).send(err);
    res.send({ message: "Attendance marked" });
  });
};

const getAttendanceByMonth = (req, res) => {
  const { student_id, month, year } = req.query;
  db.query("SELECT date, status FROM student_attendance WHERE student_id = ? AND MONTH(date) = ? AND YEAR(date) = ?", [student_id, month, year], (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
};

const getTeacherReport = (req, res) => {
  db.query(`SELECT t.name AS teacher, c.class_name, COUNT(sa.id) AS total_attendance FROM teacher_classes tc JOIN teachers t ON tc.teacher_id = t.teacher_id JOIN classes c ON tc.class_id = c.class_id LEFT JOIN student_attendance sa ON sa.class_id = c.class_id WHERE tc.teacher_id = ? GROUP BY c.class_id`, [req.params.teacher_id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
};

const studentDashboard = (req, res) => {
  res.json({ attendance: 85, homework: [{ title: "Math HW" }], fees: 5000 });
};

const getStudentsByClass = (req, res) => {
  db.query("SELECT * FROM students WHERE class_id = ?", [req.params.class_id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
};

const getTeacherStudents = (req, res) => {
  db.query(`SELECT s.student_id, s.name, s.email, s.phone, s.gender, s.address, c.class_name, s.class_id FROM teacher_students ts JOIN students s ON ts.student_id = s.student_id LEFT JOIN classes c ON s.class_id = c.class_id WHERE ts.teacher_id = ?`, [req.params.id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
};

const getTeacherResults = (req, res) => {
  db.query(`SELECT s.name, sp.marks FROM student_performance sp JOIN students s ON sp.student_id = s.student_id WHERE sp.teacher_id = ?`, [req.params.id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
};

const getAssignments = (req, res) => {
  db.query(`SELECT a.* FROM assignments a JOIN teacher_classes tc ON a.class_id = tc.class_id WHERE tc.teacher_id = ?`, [req.params.teacher_id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
};

const submitStudentForm = (req, res) => {
  const { user_id, name, email, phone, gender, dob, class_id, address, parent_name, parent_phone } = req.body;
  if (!user_id || !name || !email || !class_id) return res.status(400).json({ message: "Required fields missing" });

  db.query("SELECT * FROM student_details WHERE user_id = ?", [user_id], (err, result) => {
    if (err) return res.status(500).send(err);
    
    if (result.length > 0) {
      const updateQuery = `UPDATE student_details SET name=?, email=?, phone=?, gender=?, dob=?, class=?, address=?, parent_name=?, parent_phone=?, status='pending' WHERE user_id=?`;
      db.query(updateQuery, [name, email, phone, gender, dob, class_id, address, parent_name, parent_phone, user_id], (err) => {
        if (err) return res.status(500).send(err);
        res.status(200).json({ message: "Form updated. Waiting for approval." });
      });
    } else {
      const insertQuery = `INSERT INTO student_details (user_id, name, email, phone, gender, dob, class, address, parent_name, parent_phone, status) VALUES (?,?,?,?,?,?,?,?,?,?,'pending')`;
      db.query(insertQuery, [user_id, name, email, phone, gender, dob, class_id, address, parent_name, parent_phone], (err) => {
        if (err) return res.status(500).send(err);
        res.status(201).json({ message: "Form submitted. Waiting for approval." });
      });
    }
  });
};

const getStudentFormStatus = (req, res) => {
  db.query("SELECT status FROM student_details WHERE user_id = ?", [req.params.user_id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json({ status: result.length === 0 ? "not_filled" : result[0].status });
  });
};

const updateStudentFormStatus = (req, res) => {
  const { user_id } = req.params;
  const { status } = req.body;

  db.query("UPDATE student_details SET status = ? WHERE user_id = ?", [status, user_id], (err) => {
    if (err) return res.status(500).send(err);

    if (status === "approved") {
      db.query("SELECT * FROM student_details WHERE user_id = ?", [user_id], (err, details) => {
        if (err || details.length === 0) return;
        const d = details[0];
        
        db.query("SELECT student_id FROM students ORDER BY CAST(SUBSTRING(student_id,2) AS UNSIGNED) DESC LIMIT 1", (err, idResult) => {
          let student_id = "S1";
          if (idResult.length > 0) student_id = "S" + (parseInt(idResult[0].student_id.replace("S", "")) + 1);

          db.query(`INSERT INTO students (student_id, name, email, phone, gender, dob, class_id, address, guardian_name, guardian_phone) VALUES (?,?,?,?,?,?,?,?,?,?)`,
            [student_id, d.name, d.email, d.phone, d.gender, d.dob, d.class, d.address, d.parent_name, d.parent_phone]);
          
          db.query("INSERT INTO notifications (user_id, message, is_read, is_new) VALUES (?, ?, 0, 1)", [user_id, "Your student account has been approved!"]);
        });
      });
    } else {
      db.query("INSERT INTO notifications (user_id, message, is_read, is_new) VALUES (?, ?, 0, 1)", [user_id, "Your student application was rejected."]);
    }
    res.json({ message: `Student ${status}` });
  });
};

// ========== ✅ NEW STUDENT FUNCTIONS ==========
const getNewStudentDashboard = (req, res) => {
  const { id } = req.params;
  console.log("📊 Dashboard requested for:", id);
  
  db.query(`SELECT * FROM student_details WHERE user_id = ?`, [id], (err, result) => {
    if (err) {
      console.error("DB Error:", err);
      return res.status(500).send(err);
    }
    
    res.json({
      attendance: 85,
      homework: [{ title: "Math Assignment" }, { title: "Physics Lab" }],
      fees: 5000,
      student: result[0] || null
    });
  });
};

const getStudentClasses = (req, res) => {
  const { id } = req.params;
  console.log("📚 Classes requested for:", id);
  
  db.query(`SELECT class FROM student_details WHERE user_id = ?`, [id], (err, result) => {
    if (err) return res.status(500).send(err);
    
    const class_id = result[0]?.class;
    if (!class_id) return res.json([]);
    
    db.query(`SELECT c.class_id, c.class_name FROM classes c WHERE c.class_id = ?`, [class_id], (err, classes) => {
      if (err) return res.status(500).send(err);
      
      const classData = classes.map(c => ({
        class_id: c.class_id,
        class_name: c.class_name,
        student_count: 0,
        subject_count: 0
      }));
      res.json(classData);
    });
  });
};

const getStudentAssignments = (req, res) => {
  const { id } = req.params;
  console.log("📝 Assignments requested for:", id);
  
  res.json([
    { id: 1, title: "Math Homework", description: "Complete chapter 5", subject_name: "Mathematics", class_name: "Class 9", due_date: "2025-05-01", status: "pending" },
    { id: 2, title: "Physics Lab", description: "Write lab report", subject_name: "Physics", class_name: "Class 9", due_date: "2025-05-03", status: "submitted" }
  ]);
};

const getStudentAttendance = (req, res) => {
  const { id } = req.params;
  console.log("📅 Attendance requested for:", id);
  
  db.query(`SELECT date, status FROM student_attendance WHERE student_id = ? ORDER BY date DESC LIMIT 10`, [id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result || []);
  });
};

const getStudentResults = (req, res) => {
  res.json([
    { subject_name: "Mathematics", marks_obtained: 85, max_marks: 100, grade: "A" },
    { subject_name: "Physics", marks_obtained: 78, max_marks: 100, grade: "B+" },
    { subject_name: "Chemistry", marks_obtained: 82, max_marks: 100, grade: "A-" },
    { subject_name: "English", marks_obtained: 88, max_marks: 100, grade: "A" }
  ]);
};

const getStudentTimetable = (req, res) => {
  res.json([
    { day: "Monday", time_slot: "09:00-10:00", subject_name: "Mathematics", teacher_name: "Prof. Sharma", room: "101" },
    { day: "Monday", time_slot: "10:00-11:00", subject_name: "Physics", teacher_name: "Prof. Singh", room: "Lab 3" },
    { day: "Tuesday", time_slot: "11:00-12:00", subject_name: "Chemistry", teacher_name: "Prof. Gupta", room: "Lab 2" },
    { day: "Wednesday", time_slot: "09:00-10:00", subject_name: "English", teacher_name: "Prof. Mehta", room: "102" }
  ]);
};

const getStudentById = (req, res) => {
  const { id } = req.params;
  console.log("🔍 Profile requested for:", id);
  
  db.query(`SELECT *, class as class_id FROM student_details WHERE user_id = ?`, [id], (err, result) => {
    if (err) return res.status(500).send(err);
    if (result.length > 0) return res.json(result[0]);
    
    db.query(`SELECT * FROM students WHERE student_id = ?`, [id], (err, result) => {
      if (err) return res.status(500).send(err);
      if (result.length > 0) return res.json(result[0]);
      res.json(null);
    });
  });
};

// ========== 🆕 NEW STUDENT FEATURES (ADD THESE AT THE END, BEFORE module.exports) ==========

// 📊 Complete Student Dashboard (with real data)
const getCompleteStudentDashboard = (req, res) => {
    const { student_id } = req.params;
    console.log("📊 Complete Dashboard requested for:", student_id);
    
    const dashboardData = {};
    
    // 1. Get student basic info with class
    db.query(
        `SELECT s.*, c.class_name 
         FROM students s 
         JOIN classes c ON s.class_id = c.class_id 
         WHERE s.student_id = ?`,
        [student_id],
        (err, studentResult) => {
            if (err) {
                console.error("Error fetching student:", err);
                return res.status(500).send(err);
            }
            
            if (studentResult.length === 0) {
                return res.status(404).json({ message: "Student not found" });
            }
            
            dashboardData.student = studentResult[0];
            const class_id = dashboardData.student.class_id;
            
            // 2. Get today's attendance
            db.query(
                `SELECT status FROM student_attendance 
                 WHERE student_id = ? AND date = CURDATE()`,
                [student_id],
                (err, attendanceResult) => {
                    dashboardData.today_attendance = attendanceResult[0]?.status || 'Not Marked';
                    
                    // 3. Get attendance percentage (last 30 days)
                    db.query(
                        `SELECT 
                            COUNT(*) AS total_days,
                            SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS present_days
                         FROM student_attendance 
                         WHERE student_id = ? AND date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`,
                        [student_id],
                        (err, statsResult) => {
                            const total = statsResult[0]?.total_days || 1;
                            const present = statsResult[0]?.present_days || 0;
                            dashboardData.attendance_percentage = Math.round((present / total) * 100);
                            
                            // 4. Get pending assignments count
                            db.query(
                                `SELECT COUNT(*) AS pending_count 
                                 FROM assignments a
                                 LEFT JOIN assignment_submissions sub 
                                   ON a.id = sub.assignment_id AND sub.student_id = ?
                                 WHERE a.class_id = ? 
                                   AND a.due_date >= CURDATE()
                                   AND sub.id IS NULL`,
                                [student_id, class_id],
                                (err, assignResult) => {
                                    dashboardData.pending_assignments = assignResult[0]?.pending_count || 0;
                                    
                                    // 5. Get fee summary
                                    db.query(
                                        `SELECT 
                                            COALESCE(SUM(amount), 0) AS total_fee,
                                            COALESCE(SUM(CASE WHEN status = 'Paid' THEN amount ELSE 0 END), 0) AS paid_fee
                                         FROM fees 
                                         WHERE student_id = ? AND academic_year = '2025-26'`,
                                        [student_id],
                                        (err, feeResult) => {
                                            const total = feeResult[0]?.total_fee || 0;
                                            const paid = feeResult[0]?.paid_fee || 0;
                                            dashboardData.fee_due = total - paid;
                                            dashboardData.fee_paid = paid;
                                            
                                            // 6. Get upcoming exams
                                            db.query(
                                                `SELECT e.exam_name, e.exam_date, s.subject_name
                                                 FROM exams e
                                                 JOIN subjects s ON e.subject_id = s.subject_id
                                                 WHERE e.class_id = ? 
                                                   AND e.exam_date >= CURDATE()
                                                 ORDER BY e.exam_date
                                                 LIMIT 3`,
                                                [class_id],
                                                (err, examResult) => {
                                                    dashboardData.upcoming_exams = examResult || [];
                                                    
                                                    // 7. Get recent notifications
                                                    db.query(
                                                        `SELECT * FROM notifications 
                                                         WHERE user_id = ? OR user_id = 'ALL'
                                                         ORDER BY created_at DESC
                                                         LIMIT 5`,
                                                        [student_id],
                                                        (err, notifResult) => {
                                                            dashboardData.recent_notifications = notifResult || [];
                                                            res.json(dashboardData);
                                                        }
                                                    );
                                                }
                                            );
                                        }
                                    );
                                }
                            );
                        }
                    );
                }
            );
        }
    );
};

// 📚 Get Student's Detailed Attendance (Calendar View)
const getDetailedAttendance = (req, res) => {
    const { student_id } = req.params;
    const { month, year } = req.query;
    
    const sql = `
        SELECT date, status, DAYNAME(date) AS day_name
        FROM student_attendance 
        WHERE student_id = ? 
          AND MONTH(date) = ? 
          AND YEAR(date) = ?
        ORDER BY date
    `;
    
    db.query(sql, [student_id, month || new Date().getMonth()+1, year || new Date().getFullYear()], (err, result) => {
        if (err) return res.status(500).send(err);
        
        // Calculate summary
        const total = result.length;
        const present = result.filter(r => r.status === 'Present').length;
        const absent = result.filter(r => r.status === 'Absent').length;
        
        res.json({
            attendance: result,
            summary: {
                total_days: total,
                present_days: present,
                absent_days: absent,
                percentage: total > 0 ? Math.round((present / total) * 100) : 0
            }
        });
    });
};

// 📖 Get Student's Timetable
const getDetailedTimetable = (req, res) => {
    const { student_id } = req.params;
    
    // First get student's class
    db.query(
        `SELECT class_id FROM students WHERE student_id = ?`,
        [student_id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            if (result.length === 0) return res.json([]);
            
            const class_id = result[0].class_id;
            
            const sql = `
                SELECT t.day, t.time_slot, 
                       s.subject_name, 
                       te.name AS teacher_name,
                       te.teacher_id
                FROM timetable t
                JOIN subjects s ON t.subject_id = s.subject_id
                JOIN teachers te ON t.teacher_id = te.teacher_id
                WHERE t.class_id = ?
                ORDER BY FIELD(t.day, 'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'),
                         t.time_slot
            `;
            
            db.query(sql, [class_id], (err, result) => {
                if (err) return res.status(500).send(err);
                
                // Group by day
                const grouped = {};
                result.forEach(item => {
                    if (!grouped[item.day]) grouped[item.day] = [];
                    grouped[item.day].push(item);
                });
                
                res.json({
                    timetable: result,
                    grouped: grouped
                });
            });
        }
    );
};

// 📝 Get Student's Assignments (with submission status)
const getDetailedAssignments = (req, res) => {
    const { student_id } = req.params;
    
    // Get student's class
    db.query(
        `SELECT class_id FROM students WHERE student_id = ?`,
        [student_id],
        (err, studentResult) => {
            if (err) return res.status(500).send(err);
            if (studentResult.length === 0) return res.json([]);
            
            const class_id = studentResult[0].class_id;
            
            const sql = `
                SELECT a.*, 
                       s.subject_name,
                       t.name AS teacher_name,
                       sub.id AS submission_id,
                       sub.file_path AS submitted_file,
                       sub.submitted_at,
                       sub.marks,
                       sub.feedback,
                       sub.status AS submission_status,
                       CASE 
                           WHEN sub.id IS NULL AND a.due_date >= CURDATE() THEN 'pending'
                           WHEN sub.id IS NULL AND a.due_date < CURDATE() THEN 'overdue'
                           ELSE sub.status
                       END AS overall_status,
                       DATEDIFF(a.due_date, CURDATE()) AS days_left
                FROM assignments a
                JOIN subjects s ON a.subject_id = s.subject_id
                JOIN teachers t ON a.teacher_id = t.teacher_id
                LEFT JOIN assignment_submissions sub 
                    ON a.id = sub.assignment_id AND sub.student_id = ?
                WHERE a.class_id = ?
                ORDER BY a.due_date ASC
            `;
            
            db.query(sql, [student_id, class_id], (err, result) => {
                if (err) return res.status(500).send(err);
                
                const grouped = {
                    pending: result.filter(a => a.overall_status === 'pending'),
                    submitted: result.filter(a => a.overall_status === 'submitted'),
                    graded: result.filter(a => a.overall_status === 'graded'),
                    overdue: result.filter(a => a.overall_status === 'overdue')
                };
                
                res.json({
                    all: result,
                    grouped: grouped,
                    summary: {
                        total: result.length,
                        pending: grouped.pending.length,
                        submitted: grouped.submitted.length,
                        graded: grouped.graded.length,
                        overdue: grouped.overdue.length
                    }
                });
            });
        }
    );
};

// 📊 Get Student's Marksheet/Results
const getDetailedResults = (req, res) => {
    const { student_id } = req.params;
    
    const sql = `
        SELECT s.subject_name, 
               sp.marks,
               CASE 
                   WHEN sp.marks >= 90 THEN 'A+'
                   WHEN sp.marks >= 80 THEN 'A'
                   WHEN sp.marks >= 70 THEN 'B+'
                   WHEN sp.marks >= 60 THEN 'B'
                   WHEN sp.marks >= 50 THEN 'C'
                   WHEN sp.marks >= 40 THEN 'D'
                   ELSE 'F'
               END AS grade,
               CASE 
                   WHEN sp.marks >= 40 THEN 'Pass'
                   ELSE 'Fail'
               END AS result
        FROM student_performance sp
        JOIN subjects s ON sp.subject_id = s.subject_id
        WHERE sp.student_id = ?
        ORDER BY s.subject_name
    `;
    
    db.query(sql, [student_id], (err, result) => {
        if (err) return res.status(500).send(err);
        
        const totalMarks = result.reduce((sum, row) => sum + (row.marks || 0), 0);
        const maxMarks = result.length * 100;
        const percentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
        
        res.json({
            subjects: result,
            summary: {
                total_marks: totalMarks,
                max_marks: maxMarks,
                percentage: percentage.toFixed(2),
                overall_grade: percentage >= 90 ? 'A+' : 
                              percentage >= 80 ? 'A' : 
                              percentage >= 70 ? 'B+' : 
                              percentage >= 60 ? 'B' : 
                              percentage >= 50 ? 'C' : 
                              percentage >= 40 ? 'D' : 'F',
                result: percentage >= 40 ? 'Pass' : 'Fail'
            }
        });
    });
};

// 📋 Get Student's Syllabus Progress
const getSyllabusProgress = (req, res) => {
    const { student_id } = req.params;
    
    db.query(
        `SELECT class_id FROM students WHERE student_id = ?`,
        [student_id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            if (result.length === 0) return res.json([]);
            
            const class_id = result[0].class_id;
            
            const sql = `
                SELECT s.subject_id, s.subject_name,
                       COUNT(DISTINCT sy.syllabus_id) AS total_chapters,
                       COUNT(DISTINCT t.topic_id) AS total_topics,
                       SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) AS completed_topics,
                       ROUND(
                           (SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) / 
                           NULLIF(COUNT(DISTINCT t.topic_id), 0)) * 100, 0
                       ) AS progress_percentage
                FROM subjects s
                LEFT JOIN syllabus sy ON s.subject_id = sy.subject_id
                LEFT JOIN topics t ON sy.syllabus_id = t.syllabus_id
                WHERE s.class_id = ?
                GROUP BY s.subject_id, s.subject_name
            `;
            
            db.query(sql, [class_id], (err, result) => {
                if (err) return res.status(500).send(err);
                res.json(result);
            });
        }
    );
};

// 💰 Get Student's Fee Details
const getDetailedFees = (req, res) => {
    const { student_id } = req.params;
    
    const sql = `
        SELECT fee_id, fee_type, amount, due_date, status, 
               payment_method, transaction_id, created_at,
               academic_year,
               CASE 
                   WHEN status = 'Pending' AND due_date < CURDATE() THEN 'overdue'
                   ELSE LOWER(status)
               END AS fee_status
        FROM fees 
        WHERE student_id = ?
        ORDER BY due_date ASC
    `;
    
    db.query(sql, [student_id], (err, result) => {
        if (err) return res.status(500).send(err);
        
        const total = result.reduce((sum, f) => sum + (f.amount || 0), 0);
        const paid = result.filter(f => f.status === 'Paid').reduce((sum, f) => sum + f.amount, 0);
        const pending = result.filter(f => f.status === 'Pending').reduce((sum, f) => sum + f.amount, 0);
        
        res.json({
            fees: result,
            summary: {
                total_fee: total,
                paid_amount: paid,
                pending_amount: pending,
                payment_status: pending === 0 ? 'All Clear' : 'Payment Pending'
            }
        });
    });
};

// 📝 Submit Assignment (Student)
const submitAssignmentByStudent = (req, res) => {
    const { assignment_id, student_id } = req.body;
    const file_path = req.file ? req.file.filename : null;
    
    // Check if already submitted
    db.query(
        `SELECT id FROM assignment_submissions 
         WHERE assignment_id = ? AND student_id = ?`,
        [assignment_id, student_id],
        (err, existing) => {
            if (err) return res.status(500).send(err);
            
            if (existing.length > 0) {
                // Update existing
                db.query(
                    `UPDATE assignment_submissions 
                     SET file_path = ?, submitted_at = CURRENT_TIMESTAMP, status = 'submitted'
                     WHERE assignment_id = ? AND student_id = ?`,
                    [file_path, assignment_id, student_id],
                    (err) => {
                        if (err) return res.status(500).send(err);
                        res.json({ message: "Assignment resubmitted successfully" });
                    }
                );
            } else {
                // New submission
                db.query(
                    `INSERT INTO assignment_submissions (assignment_id, student_id, file_path) 
                     VALUES (?, ?, ?)`,
                    [assignment_id, student_id, file_path],
                    (err) => {
                        if (err) return res.status(500).send(err);
                        res.json({ message: "Assignment submitted successfully" });
                    }
                );
            }
        }
    );
};

// 🌿 Apply for Leave
const applyForLeave = (req, res) => {
    const { student_id, from_date, to_date, reason } = req.body;
    
    if (!student_id || !from_date || !to_date || !reason) {
        return res.status(400).json({ message: "All fields required" });
    }
    
    const sql = `
        INSERT INTO leave_requests (student_id, from_date, to_date, reason) 
        VALUES (?, ?, ?, ?)
    `;
    
    db.query(sql, [student_id, from_date, to_date, reason], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Leave application submitted successfully" });
    });
};

// 📋 Get Leave History
const getLeaveHistory = (req, res) => {
    const { student_id } = req.params;
    
    const sql = `
        SELECT * FROM leave_requests 
        WHERE student_id = ?
        ORDER BY created_at DESC
    `;
    
    db.query(sql, [student_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// 👨‍🏫 Get Student's Teachers List
const getMyTeachers = (req, res) => {
    const { student_id } = req.params;
    
    db.query(
        `SELECT class_id FROM students WHERE student_id = ?`,
        [student_id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            if (result.length === 0) return res.json([]);
            
            const class_id = result[0].class_id;
            
            const sql = `
                SELECT DISTINCT te.teacher_id, te.name, te.email, te.phone, 
                       te.subject, te.qualification, te.photo,
                       s.subject_name
                FROM teacher_classes tc
                JOIN teachers te ON tc.teacher_id = te.teacher_id
                JOIN subjects s ON tc.subject_id = s.subject_id
                WHERE tc.class_id = ?
                ORDER BY te.name
            `;
            
            db.query(sql, [class_id], (err, result) => {
                if (err) return res.status(500).send(err);
                res.json(result);
            });
        }
    );
};

// 🔔 Get Student Notifications
const getMyNotifications = (req, res) => {
    const { student_id } = req.params;
    
    const sql = `
        SELECT * FROM notifications 
        WHERE user_id = ? OR user_id = 'ALL'
        ORDER BY created_at DESC
        LIMIT 20
    `;
    
    db.query(sql, [student_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// 📝 Update Student Profile
const updateMyProfile = (req, res) => {
    const { student_id } = req.params;
    const { name, phone, address, guardian_name, guardian_phone } = req.body;
    
    const sql = `
        UPDATE students 
        SET name = ?, phone = ?, address = ?, 
            guardian_name = ?, guardian_phone = ?
        WHERE student_id = ?
    `;
    
    db.query(sql, [name, phone, address, guardian_name, guardian_phone, student_id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Profile updated successfully" });
    });
};

// 🔐 Change Password
const changeStudentPassword = (req, res) => {
    const { student_id } = req.params;
    const { old_password, new_password } = req.body;
    
    // First get user_id from students
    db.query(
        `SELECT email FROM students WHERE student_id = ?`,
        [student_id],
        (err, studentResult) => {
            if (err) return res.status(500).send(err);
            
            const email = studentResult[0]?.email;
            
            // Update in users table
            db.query(
                `SELECT * FROM users WHERE useremail = ?`,
                [email],
                (err, userResult) => {
                    if (err) return res.status(500).send(err);
                    
                    // Here you would verify old password with bcrypt
                    // For now, simple update
                    const bcrypt = require('bcrypt');
                    const hashedPassword = bcrypt.hashSync(new_password, 10);
                    
                    db.query(
                        `UPDATE users SET password = ? WHERE useremail = ?`,
                        [hashedPassword, email],
                        (err) => {
                            if (err) return res.status(500).send(err);
                            res.json({ message: "Password changed successfully" });
                        }
                    );
                }
            );
        }
    );
};

module.exports = {
  addStudent,
   getStudents,
    updateStudent,
     deleteStudent,
      uploadStudentPhoto,
       getStudentFees,
  markAttendance,
   getAttendanceByMonth,
    getTeacherReport,
     getStudentsByClass,
      studentDashboard,
  getTeacherStudents,
   getTeacherResults,
    getAssignments,
     assignStudentToTeacher,
      getTeachersByClass,
  submitStudentForm,
   getStudentFormStatus,
    updateStudentFormStatus,
  getStudentDashboard: getNewStudentDashboard,
  getStudentClasses,
   getStudentAssignments,
    getStudentAttendance,
  getStudentResults,
   getStudentTimetable,
    getStudentById,getCompleteStudentDashboard,
    getDetailedAttendance,
    getDetailedTimetable,
    getDetailedAssignments,
    getDetailedResults,
    getSyllabusProgress,
    getDetailedFees,
    submitAssignmentByStudent,
    applyForLeave,
    getLeaveHistory,
    getMyTeachers,
    getMyNotifications,
    updateMyProfile,
    changeStudentPassword
};