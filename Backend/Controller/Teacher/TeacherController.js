const db = require("../../Model/dbConnect");

const addTeacher = (req, res) => {
  try {
    let { teacher_id, name, email, subject, phone, gender, address, salary, joining_date, qualification, experience } = req.body;

    teacher_id = teacher_id?.trim();
    name = name?.trim();
    email = email?.trim();
    subject = subject?.trim();

    if (!teacher_id || !name || !email || !subject) {
      return res.status(400).send({
        message: "Teacher ID, Name, Email, Subject required"
      });
    }

    const sql = `INSERT INTO teachers 
    (teacher_id,name,email,subject,phone,gender,address,salary,joining_date,qualification,experience) 
    VALUES (?,?,?,?,?,?,?,?,?,?,?)`;

    db.query(
      sql,
      [teacher_id, name, email, subject, phone || null, gender || null, address || null, salary ? Number(salary) : null, joining_date || null, qualification || null, experience ? Number(experience) : null],
      (err) => {
        if (err) {
          console.log("❌ DB ERROR:", err);

          if (err.code === "ER_DUP_ENTRY") {
            return res.status(400).send({
              message: "Teacher ID already exists"
            });
          }

          return res.status(500).send(err);
        }

        res.status(201).send({
          message: "Teacher Added Successfully"
        });
      }
    );
  } catch (error) {
    console.log("❌ SERVER ERROR:", error);
    res.status(500).send({
      message: "Server Error",
      error
    });
  }
};

const getTeachers = (req, res) => {
  db.query(
    "SELECT * FROM teachers ORDER BY created_at DESC",
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send({
        total: result.length,
        data: result
      });
    }
  );
};

const getTeacherById = (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT * FROM teachers WHERE teacher_id=?",
    [id],
    (err, result) => {
      if (err) return res.status(500).send(err);

      if (result.length === 0) {
        return res.status(404).send({ message: "Teacher not found" });
      }

      res.send(result[0]);
    }
  );
};

const updateTeacher = (req, res) => {
  const { id } = req.params;

  const data = {
    name: req.body.name,
    email: req.body.email,
    subject: req.body.subject
  };

  if (!data.name || !data.email || !data.subject) {
    return res.status(400).send({
      message: "Name, Email, Subject required"
    });
  }

  db.query(
    "UPDATE teachers SET ? WHERE teacher_id=?",
    [data, id],
    (err, result) => {
      if (err) return res.status(500).send(err);

      if (result.affectedRows === 0) {
        return res.status(404).send({ message: "Teacher not found" });
      }

      res.send({ message: "Teacher Updated Successfully" });
    }
  );
};

const deleteTeacher = (req, res) => {
  const { id } = req.params;

  db.query(
    "DELETE FROM teachers WHERE teacher_id=?",
    [id],
    (err, result) => {
      if (err) return res.status(500).send(err);

      if (result.affectedRows === 0) {
        return res.status(404).send({ message: "Teacher not found" });
      }

      res.send({ message: "Teacher Deleted Successfully" });
    }
  );
};

const uploadPhoto = (req, res) => {
  const { id } = req.params;

  if (!req.file) {
    return res.status(400).send({ message: "No file uploaded" });
  }

  const photo = req.file.filename;

  db.query(
    "UPDATE teachers SET photo=? WHERE teacher_id=?",
    [photo, id],
    (err) => {
      if (err) return res.status(500).send(err);

      res.send({ message: "Photo uploaded successfully" });
    }
  );
};

const getTeacherSubjects = (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT * FROM teacher_subjects_new WHERE teacher_id=?",
    [id],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send(result);
    }
  );
};

// ✅ GET TEACHER STUDENTS
const getTeacherStudents = (req, res) => {
  const { id } = req.params;
  
  const sql = `
    SELECT 
      s.student_id, 
      s.name, 
      s.email, 
      s.phone,
      s.gender,
      s.address,
      c.class_name,
      s.class_id
    FROM teacher_students ts
    JOIN students s ON ts.student_id = s.student_id
    LEFT JOIN classes c ON s.class_id = c.class_id
    WHERE ts.teacher_id = ?
  `;

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.log("Error in getTeacherStudents:", err);
      return res.status(500).send(err);
    }
    console.log("Students found:", result.length);
    res.send(result);
  });
};

const getTeacherAttendance = (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT * FROM teacher_attendance WHERE teacher_id=?",
    [id],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send(result);
    }
  );
};

const assignClass = (req, res) => {
    const { teacher_id, class_id, subject_id } = req.body;
    
    // 🆕 DETAILED DEBUG
    console.log("═══════════════════════════════════");
    console.log("📥 ASSIGN CLASS REQUEST RECEIVED");
    console.log("═══════════════════════════════════");
    console.log("👨‍🏫 Teacher ID:", teacher_id, "| Type:", typeof teacher_id);
    console.log("📚 Class ID:", class_id, "| Type:", typeof class_id);
    console.log("📖 Subject ID:", subject_id, "| Type:", typeof subject_id);
    console.log("📦 Full Body:", req.body);
    console.log("═══════════════════════════════════");

    if (!teacher_id || !class_id) {
        console.log("❌ Missing required fields");
        return res.status(400).send({ message: "Teacher ID and Class ID required" });
    }

    // 🆕 Check if teacher exists
    db.query("SELECT teacher_id, name FROM teachers WHERE teacher_id = ?", [teacher_id], (err, teacherCheck) => {
        if (err) {
            console.log("❌ Teacher check error:", err);
        } else {
            console.log("👨‍🏫 Teacher exists:", teacherCheck.length > 0 ? teacherCheck[0].name : "NOT FOUND!");
        }
    });

    // 🆕 Check if class exists
    db.query("SELECT class_id, class_name FROM classes WHERE class_id = ?", [class_id], (err, classCheck) => {
        if (err) {
            console.log("❌ Class check error:", err);
        } else {
            console.log("📚 Class exists:", classCheck.length > 0 ? classCheck[0].class_name : "NOT FOUND!");
        }
    });

    // Insert into teacher_classes
    const sql = "INSERT INTO teacher_classes (teacher_id, class_id, subject_id) VALUES (?, ?, ?)";
    const values = [teacher_id, class_id, subject_id || null];
    
    console.log("📝 SQL:", sql);
    console.log("🔢 Values:", values);

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("❌ DB INSERT ERROR:", err);
            return res.status(500).send({ message: "Database error", error: err.message });
        }

        console.log("✅ Insert successful!");
        console.log("📊 Affected rows:", result.affectedRows);
        console.log("🆔 Insert ID:", result.insertId);

        // 🆕 Verify insertion
        db.query(
            "SELECT * FROM teacher_classes WHERE teacher_id = ? AND class_id = ? AND subject_id = ?",
            [teacher_id, class_id, subject_id || null],
            (err, verifyResult) => {
                if (err) {
                    console.log("❌ Verification query error:", err);
                } else {
                    console.log("✅ Verification: Record exists =", verifyResult.length > 0);
                    if (verifyResult.length > 0) {
                        console.log("📋 Record:", verifyResult[0]);
                    }
                }
            }
        );

        // Map students to teacher
        db.query(
            `INSERT IGNORE INTO teacher_students (teacher_id, student_id)
             SELECT ?, student_id FROM students WHERE class_id = ?`,
            [teacher_id, class_id],
            (err, mapResult) => {
                if (err) {
                    console.log("❌ Student mapping error:", err);
                } else {
                    console.log("✅ Students mapped:", mapResult.affectedRows);
                }
            }
        );

        res.send({ 
            message: "Teacher assigned to class successfully",
            teacher_id,
            class_id,
            subject_id
        });
    });
};

const getAssignedTeacher = (req, res) => {
  const { class_id, subject_id } = req.params;

  db.query(
    `SELECT t.* 
     FROM teacher_classes tc
     JOIN teachers t ON t.teacher_id = tc.teacher_id
     WHERE tc.class_id=? AND tc.subject_id=?`,
    [class_id, subject_id],
    (err, result) => {
      if (err) return res.status(500).send(err);

      res.send(result[0] || null);
    }
  );
};

// ✅ TEACHER FULL DETAILS
const getTeacherFullDetails = (req, res) => {
  const { id } = req.params;

  db.query(
    `SELECT tc.class_id, c.class_name, s.subject_name
     FROM teacher_classes tc
     LEFT JOIN classes c ON c.class_id = tc.class_id
     LEFT JOIN subjects s ON s.subject_id = tc.subject_id
     WHERE tc.teacher_id=?`,
    [id],
    (err, result) => {
      if (err) return res.status(500).send(err);
      res.send(result);
    }
  );
};

// ✅ TEACHER DASHBOARD
const teacherDashboard = (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT 
      c.class_name,
      s.subject_name,
      tc.class_id,
      tc.subject_id
    FROM teacher_classes tc
    JOIN classes c ON tc.class_id = c.class_id
    JOIN subjects s ON tc.subject_id = s.subject_id
    WHERE tc.teacher_id = ?
  `;

  db.query(query, [id], (err, result) => {
    if (err) {
      console.log("Error in teacherDashboard:", err);
      return res.status(500).json({ message: "Server Error" });
    }
    console.log("Dashboard data found:", result.length);
    res.json(result);
  });
};

// ✅ TEACHER SUMMARY
const getTeacherDashboard = (req, res) => {
  const { id } = req.params;

  const classQuery = `
    SELECT COUNT(DISTINCT class_id) as totalClasses 
    FROM teacher_classes 
    WHERE teacher_id = ?
  `;

  const studentQuery = `
    SELECT COUNT(DISTINCT s.student_id) as totalStudents
    FROM teacher_students ts
    JOIN students s ON ts.student_id = s.student_id
    WHERE ts.teacher_id = ?
  `;

  db.query(classQuery, [id], (err, classResult) => {
    if (err) {
      console.log("Class query error:", err);
      return res.status(500).send(err);
    }

    db.query(studentQuery, [id], (err, studentResult) => {
      if (err) {
        console.log("Student query error:", err);
        return res.status(500).send(err);
      }

      const summary = {
        totalClasses: classResult[0]?.totalClasses || 0,
        totalStudents: studentResult[0]?.totalStudents || 0,
        assignments: 5,
        attendance: 85
      };

      console.log("Summary data:", summary);
      res.json(summary);
    });
  });
};

const saveTeacherForm = (req, res) => {
  const {
    user_id,
    name,
    subject,
    phone,
    qualification,
    experience,
    address,
    gender,
    dob
  } = req.body;

  const certificate = req.file ? req.file.filename : null;

  db.query(
    `INSERT INTO teacher_details 
    (user_id, name, subject, phone, qualification, experience, address, gender, dob, certificate, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    ON DUPLICATE KEY UPDATE
    name=VALUES(name),
    subject=VALUES(subject),
    phone=VALUES(phone),
    qualification=VALUES(qualification),
    experience=VALUES(experience),
    address=VALUES(address),
    gender=VALUES(gender),
    dob=VALUES(dob),
    certificate=VALUES(certificate),
    status='pending'
    `,
    [
      user_id,
      name,
      subject,
      phone,
      qualification,
      parseInt(experience),
      address,
      gender,
      dob,
      certificate
    ],
    (err) => {
      if (err) return res.status(500).json(err);

      res.json({ message: "Form submitted successfully" });
    }
  );
};

const getTeacherForm = (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT * FROM teacher_details WHERE user_id=?",
    [id],
    (err, data) => {
      if (err) return res.status(500).send(err);

      if (!data || data.length === 0) {
        return res.json(null);
      }

      res.json(data[0]);
    }
  );
};

const updateTeacherStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  db.query(
    "UPDATE teacher_details SET status=? WHERE user_id=?",
    [status, id],
    (err) => {
      if (err) return res.status(500).send(err);

      if (status === "approved") {
        db.query(
          `INSERT INTO teachers (teacher_id, name, subject, qualification, experience)
SELECT user_id, name, subject, qualification, experience
FROM teacher_details
WHERE user_id=?
ON DUPLICATE KEY UPDATE
name=VALUES(name),
subject=VALUES(subject),
qualification=VALUES(qualification),
experience=VALUES(experience);`,
          [id]
        );
      }

      res.send({ message: "Updated" });
    }
  );
};

const getTeacherClasses = (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT c.class_id, c.class_name
    FROM teacher_classes tc
    JOIN classes c ON tc.class_id = c.class_id
    WHERE tc.teacher_id = ?
  `;

  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
};

// ========== 🆕 NEW TEACHER FEATURES (ADD BEFORE module.exports) ==========

// 📊 Complete Teacher Dashboard (Premium)
const getCompleteTeacherDashboard = (req, res) => {
    const { teacher_id } = req.params;
    console.log("📊 Complete Teacher Dashboard requested for:", teacher_id);
    
    const dashboardData = {};
    
    // 1. Get teacher basic info with stats
    db.query(
        `SELECT t.*, 
                (SELECT COUNT(DISTINCT class_id) FROM teacher_classes WHERE teacher_id = ?) AS total_classes,
                (SELECT COUNT(DISTINCT ts.student_id) 
                 FROM teacher_students ts 
                 WHERE ts.teacher_id = ?) AS total_students
         FROM teachers t 
         WHERE t.teacher_id = ?`,
        [teacher_id, teacher_id, teacher_id],
        (err, teacherResult) => {
            if (err) return res.status(500).send(err);
            dashboardData.teacher = teacherResult[0] || {};
            
            // 2. Get today's classes
            db.query(
                `SELECT t.day, t.time_slot, s.subject_name, c.class_name
                 FROM timetable t
                 JOIN subjects s ON t.subject_id = s.subject_id
                 JOIN classes c ON t.class_id = c.class_id
                 WHERE t.teacher_id = ? AND t.day = DAYNAME(CURDATE())
                 ORDER BY t.time_slot`,
                [teacher_id],
                (err, todayClasses) => {
                    dashboardData.today_classes = todayClasses || [];
                    
                    // 3. Get pending assignments to grade
                    db.query(
                        `SELECT COUNT(*) AS pending_grading
                         FROM assignment_submissions sub
                         JOIN assignments a ON sub.assignment_id = a.id
                         WHERE a.teacher_id = ? AND sub.status = 'submitted'`,
                        [teacher_id],
                        (err, gradingResult) => {
                            dashboardData.pending_grading = gradingResult[0]?.pending_grading || 0;
                            
                            // 4. Get recent submissions
                            db.query(
                                `SELECT sub.*, a.title, s.name AS student_name
                                 FROM assignment_submissions sub
                                 JOIN assignments a ON sub.assignment_id = a.id
                                 JOIN students s ON sub.student_id = s.student_id
                                 WHERE a.teacher_id = ?
                                 ORDER BY sub.submitted_at DESC
                                 LIMIT 5`,
                                [teacher_id],
                                (err, recentSubmissions) => {
                                    dashboardData.recent_submissions = recentSubmissions || [];
                                    
                                    // 5. Get upcoming deadlines
                                    db.query(
                                        `SELECT a.*, s.subject_name, c.class_name
                                         FROM assignments a
                                         JOIN subjects s ON a.subject_id = s.subject_id
                                         JOIN classes c ON a.class_id = c.class_id
                                         WHERE a.teacher_id = ? AND a.due_date >= CURDATE()
                                         ORDER BY a.due_date
                                         LIMIT 5`,
                                        [teacher_id],
                                        (err, upcomingDeadlines) => {
                                            dashboardData.upcoming_deadlines = upcomingDeadlines || [];
                                            
                                            // 6. Get attendance overview
                                            db.query(
                                                `SELECT 
                                                    c.class_name,
                                                    COUNT(DISTINCT sa.student_id) AS present_today
                                                 FROM teacher_classes tc
                                                 JOIN classes c ON tc.class_id = c.class_id
                                                 LEFT JOIN student_attendance sa 
                                                   ON sa.class_id = tc.class_id 
                                                   AND sa.date = CURDATE() 
                                                   AND sa.status = 'Present'
                                                 WHERE tc.teacher_id = ?
                                                 GROUP BY c.class_id`,
                                                [teacher_id],
                                                (err, attendanceOverview) => {
                                                    dashboardData.attendance_overview = attendanceOverview || [];
                                                    
                                                    // 7. Get recent notifications
                                                    db.query(
                                                        `SELECT * FROM notifications 
                                                         WHERE user_id = ? OR user_id = 'ALL_TEACHERS' OR user_id = 'ALL'
                                                         ORDER BY created_at DESC
                                                         LIMIT 5`,
                                                        [teacher_id],
                                                        (err, notifications) => {
                                                            dashboardData.recent_notifications = notifications || [];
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

// 📚 Get Teacher's Detailed Classes
const getDetailedClasses = (req, res) => {
    const { teacher_id } = req.params;
    
    const sql = `
        SELECT DISTINCT c.class_id, c.class_name,
               (SELECT COUNT(*) FROM students s WHERE s.class_id = c.class_id) AS student_count,
               (SELECT COUNT(DISTINCT tc2.subject_id) 
                FROM teacher_classes tc2 
                WHERE tc2.teacher_id = ? AND tc2.class_id = c.class_id) AS subject_count
        FROM teacher_classes tc
        JOIN classes c ON tc.class_id = c.class_id
        WHERE tc.teacher_id = ?
        ORDER BY c.class_name
    `;
    
    db.query(sql, [teacher_id, teacher_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// 👨‍🎓 Get Teacher's Students with Details
const getDetailedStudents = (req, res) => {
    const { teacher_id } = req.params;
    const { class_id } = req.query;
    
    let sql = `
        SELECT DISTINCT s.student_id, s.name, s.email, s.phone, 
               s.gender, s.address, s.dob, c.class_name
        FROM teacher_students ts
        JOIN students s ON ts.student_id = s.student_id
        JOIN classes c ON s.class_id = c.class_id
        WHERE ts.teacher_id = ?
    `;
    
    const params = [teacher_id];
    
    if (class_id) {
        sql += ` AND s.class_id = ?`;
        params.push(class_id);
    }
    
    sql += ` ORDER BY s.name`;
    
    db.query(sql, params, (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// 📝 Get Teacher's Assignments (Created by teacher)
const getTeacherAssignmentsDetailed = (req, res) => {
    const { teacher_id } = req.params;
    
    const sql = `
        SELECT a.*, 
               s.subject_name, 
               c.class_name,
               (SELECT COUNT(*) FROM assignment_submissions sub 
                WHERE sub.assignment_id = a.id) AS submission_count,
               (SELECT COUNT(*) FROM assignment_submissions sub 
                WHERE sub.assignment_id = a.id AND sub.status = 'submitted') AS pending_grading
        FROM assignments a
        JOIN subjects s ON a.subject_id = s.subject_id
        JOIN classes c ON a.class_id = c.class_id
        WHERE a.teacher_id = ?
        ORDER BY a.due_date DESC
    `;
    
    db.query(sql, [teacher_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// 📊 Get Teacher's Attendance Overview
const getTeacherAttendanceOverview = (req, res) => {
    const { teacher_id } = req.params;
    
    const sql = `
        SELECT c.class_id, c.class_name,
               COUNT(DISTINCT s.student_id) AS total_students,
               COALESCE(
                   (SELECT ROUND(AVG(att_pct), 2)
                    FROM (
                        SELECT student_id,
                               ROUND((SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2) AS att_pct
                        FROM student_attendance
                        WHERE class_id = c.class_id AND date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                        GROUP BY student_id
                    ) t
                   ), 0) AS avg_attendance
        FROM teacher_classes tc
        JOIN classes c ON tc.class_id = c.class_id
        LEFT JOIN students s ON s.class_id = c.class_id
        WHERE tc.teacher_id = ?
        GROUP BY c.class_id, c.class_name
    `;
    
    db.query(sql, [teacher_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// 📈 Get Teacher's Results Overview
const getTeacherResultsOverview = (req, res) => {
    const { teacher_id } = req.params;
    
    const sql = `
        SELECT c.class_name, s.subject_name,
               COUNT(DISTINCT sp.student_id) AS students_evaluated,
               ROUND(AVG(sp.marks), 2) AS avg_marks,
               MAX(sp.marks) AS highest_marks,
               MIN(sp.marks) AS lowest_marks
        FROM teacher_classes tc
        JOIN classes c ON tc.class_id = c.class_id
        JOIN subjects s ON tc.subject_id = s.subject_id
        LEFT JOIN student_performance sp ON sp.subject_id = s.subject_id
        WHERE tc.teacher_id = ?
        GROUP BY c.class_id, s.subject_id
    `;
    
    db.query(sql, [teacher_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// 📅 Get Teacher's Timetable
const getTeacherTimetableDetailed = (req, res) => {
    const { teacher_id } = req.params;
    
    const sql = `
        SELECT t.day, t.time_slot, 
               s.subject_name, 
               c.class_name,
               c.class_id
        FROM timetable t
        JOIN subjects s ON t.subject_id = s.subject_id
        JOIN classes c ON t.class_id = c.class_id
        WHERE t.teacher_id = ?
        ORDER BY FIELD(t.day, 'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'),
                 t.time_slot
    `;
    
    db.query(sql, [teacher_id], (err, result) => {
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
};

// 💰 Get Teacher's Salary Info
const getTeacherSalary = (req, res) => {
    const { teacher_id } = req.params;
    
    db.query(
        `SELECT salary, joining_date, 
                TIMESTAMPDIFF(YEAR, joining_date, CURDATE()) AS years_of_service,
                qualification, experience
         FROM teachers WHERE teacher_id = ?`,
        [teacher_id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.json(result[0] || {});
        }
    );
};

// 🌿 Teacher Leave Management
const applyTeacherLeave = (req, res) => {
    const { teacher_id, from_date, to_date, reason } = req.body;
    
    if (!teacher_id || !from_date || !to_date || !reason) {
        return res.status(400).json({ message: "All fields required" });
    }
    
    // Add to leave_requests table
    const sql = `
        INSERT INTO leave_requests (student_id, from_date, to_date, reason) 
        VALUES (?, ?, ?, ?)
    `;
    
    db.query(sql, [teacher_id, from_date, to_date, reason], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Leave application submitted successfully" });
    });
};

const getTeacherLeaveHistory = (req, res) => {
    const { teacher_id } = req.params;
    
    const sql = `
        SELECT * FROM leave_requests 
        WHERE student_id = ?
        ORDER BY created_at DESC
    `;
    
    db.query(sql, [teacher_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// 🔔 Get Teacher Notifications
const getTeacherNotifications = (req, res) => {
    const { teacher_id } = req.params;
    
    const sql = `
        SELECT * FROM notifications 
        WHERE user_id = ? OR user_id = 'ALL_TEACHERS' OR user_id = 'ALL'
        ORDER BY created_at DESC
        LIMIT 20
    `;
    
    db.query(sql, [teacher_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// 📝 Update Teacher Profile
const updateTeacherProfile = (req, res) => {
    const { teacher_id } = req.params;
    const { name, phone, address, qualification, experience } = req.body;
    
    const sql = `
        UPDATE teachers 
        SET name = ?, phone = ?, address = ?, qualification = ?, experience = ?
        WHERE teacher_id = ?
    `;
    
    db.query(sql, [name, phone, address, qualification, experience, teacher_id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Profile updated successfully" });
    });
};

// 📚 Get Teacher Syllabus Progress
const getTeacherSyllabusProgress = (req, res) => {
    const { teacher_id } = req.params;
    
    const sql = `
        SELECT s.subject_name, c.class_name,
               COUNT(DISTINCT sy.syllabus_id) AS total_chapters,
               COUNT(DISTINCT t.topic_id) AS total_topics,
               SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) AS completed_topics,
               ROUND(
                   (SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) / 
                   NULLIF(COUNT(DISTINCT t.topic_id), 0)) * 100, 0
               ) AS progress_percentage
        FROM teacher_classes tc
        JOIN subjects s ON tc.subject_id = s.subject_id
        JOIN classes c ON tc.class_id = c.class_id
        LEFT JOIN syllabus sy ON sy.subject_id = s.subject_id AND sy.class_id = c.class_id
        LEFT JOIN topics t ON sy.syllabus_id = t.syllabus_id
        WHERE tc.teacher_id = ?
        GROUP BY s.subject_id, c.class_id
    `;
    
    db.query(sql, [teacher_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// 📊 Get Teacher Fee Collection Summary
const getTeacherFeeCollection = (req, res) => {
    const { teacher_id } = req.params;
    
    const sql = `
        SELECT c.class_name,
               COUNT(DISTINCT f.student_id) AS students_paid,
               COALESCE(SUM(f.amount), 0) AS total_collected
        FROM teacher_classes tc
        JOIN classes c ON tc.class_id = c.class_id
        LEFT JOIN fees f ON f.student_id IN (
            SELECT student_id FROM students WHERE class_id = c.class_id
        ) AND f.status = 'Paid' AND f.academic_year = '2025-26'
        WHERE tc.teacher_id = ?
        GROUP BY c.class_id, c.class_name
    `;
    
    db.query(sql, [teacher_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

module.exports = {addTeacher, getTeachers, getTeacherById, updateTeacher, deleteTeacher, uploadPhoto, getTeacherSubjects, getTeacherStudents, getTeacherAttendance, assignClass, getAssignedTeacher, getTeacherFullDetails, teacherDashboard, getTeacherDashboard, saveTeacherForm, getTeacherForm, updateTeacherStatus,getTeacherClasses, getCompleteTeacherDashboard,
    getDetailedClasses,
    getDetailedStudents,
    getTeacherAssignmentsDetailed,
    getTeacherAttendanceOverview,
    getTeacherResultsOverview,
    getTeacherTimetableDetailed,
    getTeacherSalary,
    applyTeacherLeave,
    getTeacherLeaveHistory,
    getTeacherNotifications,
    updateTeacherProfile,
    getTeacherSyllabusProgress,
    getTeacherFeeCollection };