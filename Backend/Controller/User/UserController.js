const db = require("../../Model/dbConnect");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// =============================================
// SIGNUP
// =============================================
const signup = async (req, res) => {
  const { username, useremail, password, role } = req.body;

  if (!username || !useremail || !password || !role) {
    return res.status(400).json({ message: "All fields required" });
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(useremail)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  // Password length check
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  try {
    db.query(
      "SELECT user_id FROM users ORDER BY CAST(SUBSTRING(user_id,2) AS UNSIGNED) DESC LIMIT 1",
      async (err, result) => {
        if (err) {
          console.error("Signup Error - User ID fetch:", err);
          return res.status(500).json({ message: "Database error", error: err.message });
        }

        let user_id = "U1";
        if (result.length > 0) {
          const lastId = result[0].user_id;
          const number = parseInt(lastId.replace("U", ""));
          user_id = "U" + (number + 1);
        }

        const hash = await bcrypt.hash(password, 10);

        db.query(
          "INSERT INTO users (user_id,username,useremail,password,status,role) VALUES (?,?,?,?,?,?)",
          [user_id, username, useremail, hash, 1, role],
          (err) => {
            if (err) {
              console.error("Signup Error - User insert:", err);
              if (err.code === "ER_DUP_ENTRY") {
                return res.status(400).json({ message: "Email already exists" });
              }
              return res.status(500).json({ message: "Database error", error: err.message });
            }

            db.query(
              "SELECT roleid FROM role WHERE rolename=?",
              [role],
              (err, roleData) => {
                if (err) {
                  console.error("Signup Error - Role fetch:", err);
                  return res.status(500).json({ message: "Database error", error: err.message });
                }

                if (roleData.length === 0) {
                  return res.status(400).json({ message: "Invalid role" });
                }

                const roleid = roleData[0].roleid;

                db.query(
                  "INSERT INTO role_assign (user_id, roleid) VALUES (?,?)",
                  [user_id, roleid],
                  (err) => {
                    if (err) {
                      console.error("Signup Error - Role assign:", err);
                      return res.status(500).json({ message: "Database error", error: err.message });
                    }

                    // TEACHER - Create teacher_details entry
                    if (role === "Teacher") {
                      db.query(
                        "INSERT INTO teacher_details (user_id, status) VALUES (?, 'not_filled')",
                        [user_id],
                        (err) => {
                          if (err) console.error("Teacher details insert error:", err);
                        }
                      );
                    }

                    // STUDENT - Create student_details entry
                    if (role === "Student") {
                      db.query(
                        "INSERT INTO student_details (user_id, status) VALUES (?, 'not_filled')",
                        [user_id],
                        (err) => {
                          if (err) console.error("Student details insert error:", err);
                        }
                      );
                    }

                    res.status(201).json({
                      message: "Signup Success",
                      user_id
                    });
                  }
                );
              }
            );
          }
        );
      }
    );
  } catch (error) {
    console.error("Signup Error - Server:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// =============================================
// LOGIN
// =============================================
const login = (req, res) => {
  const { useremail, password } = req.body;

  console.log("📝 Login attempt:", useremail);

  if (!useremail || !password) {
    return res.status(400).json({ message: "Email & Password required" });
  }

  db.query(
    `SELECT u.*, r.rolename 
     FROM users u
     LEFT JOIN role_assign ra ON u.user_id = ra.user_id
     LEFT JOIN role r ON ra.roleid = r.roleid
     WHERE u.useremail=?`,
    [useremail],
    async (err, data) => {
      if (err) {
        console.error("Login Error - DB query:", err);
        return res.status(500).json({ message: "Database error", error: err.message });
      }

      if (data.length === 0) {
        console.log("❌ User not found:", useremail);
        return res.status(404).json({ message: "User not found" });
      }

      const user = data[0];

      if (user.status !== 1) {
        console.log("❌ Inactive account:", useremail);
        return res.status(403).json({ message: "Account is inactive. Contact admin." });
      }

      const check = await bcrypt.compare(password, user.password);
      if (!check) {
        console.log("❌ Wrong password for:", useremail);
        return res.status(401).json({ message: "Wrong password" });
      }

      if (!user.rolename) {
        console.log("❌ No role assigned:", useremail);
        return res.status(400).json({ message: "Role not assigned. Contact admin." });
      }

      console.log("✅ Login successful:", useremail, "Role:", user.rolename);

      // Generate JWT Token
      const token = jwt.sign(
        { id: user.user_id, role: user.rolename, username: user.username },
        process.env.JWT_SECRET || "roshan123",
        { expiresIn: "7d" }
      );

      const loginTime = new Date().toISOString();

      // =============================================
      // TEACHER LOGIN
      // =============================================
      if (user.rolename === "Teacher") {
        db.query(
          "SELECT status FROM teacher_details WHERE user_id=?",
          [user.user_id],
          (err, result) => {
            if (err) {
              console.error("Teacher status fetch error:", err);
              return res.status(500).json({ message: "Database error", error: err.message });
            }

            let teacherStatus = "not_filled";
            if (result.length > 0) {
              teacherStatus = result[0].status || "pending";
            }

            // ✅ Get teacher_id from teachers table (using user_id)
            db.query(
              "SELECT teacher_id FROM teachers WHERE teacher_id = ?",
              [user.user_id],
              (err, teacherResult) => {
                const teacher_id = teacherResult && teacherResult.length > 0 
                  ? teacherResult[0].teacher_id 
                  : user.user_id;

                return res.json({
                  message: "Login Success",
                  token,
                  user: {
                    user_id: user.user_id,
                    username: user.username,
                    useremail: user.useremail,
                    role: user.rolename,
                    photo: user.photo || null,
                    teacherStatus,
                    teacher_id: teacher_id
                  },
                  login_time: loginTime
                });
              }
            );
          }
        );
      } 
      
      // =============================================
      // STUDENT LOGIN
      // =============================================
      else if (user.rolename === "Student") {
        db.query(
          "SELECT status FROM student_details WHERE user_id = ?",
          [user.user_id],
          (err, result) => {
            if (err) {
              console.error("Student status fetch error:", err);
              return res.status(500).json({ message: "Database error", error: err.message });
            }

            const studentStatus = result.length > 0 
              ? (result[0].status || "pending") 
              : "not_filled";

            // ✅ Get student_id from students table using user_id
            db.query(
              "SELECT student_id FROM students WHERE student_id = ?",
              [user.user_id],
              (err, studentResult) => {
                if (err) {
                  console.error("Student fetch error:", err);
                }

                const student_id = studentResult && studentResult.length > 0 
                  ? studentResult[0].student_id 
                  : null;

                return res.json({
                  message: "Login Success",
                  token,
                  user: {
                    user_id: user.user_id,
                    username: user.username,
                    useremail: user.useremail,
                    role: user.rolename,
                    photo: user.photo || null,
                    studentStatus,
                    student_id: student_id
                  },
                  login_time: loginTime
                });
              }
            );
          }
        );
      } 
      
      // =============================================
      // ADMIN / OTHER ROLES LOGIN
      // =============================================
      else {
        return res.json({
          message: "Login Success",
          token,
          user: {
            user_id: user.user_id,
            username: user.username,
            useremail: user.useremail,
            role: user.rolename,
            photo: user.photo || null
          },
          login_time: loginTime
        });
      }
    }
  );
};

// =============================================
// GET ALL USERS
// =============================================
const getUsers = (req, res) => {
  db.query(
    `SELECT u.user_id, u.username, u.useremail, u.status, u.created_on, u.photo, u.phone,
     r.rolename 
     FROM users u
     LEFT JOIN role_assign ra ON u.user_id = ra.user_id
     LEFT JOIN role r ON ra.roleid = r.roleid
     ORDER BY u.created_on DESC`,
    (err, data) => {
      if (err) {
        console.error("Get Users Error:", err);
        return res.status(500).json({ message: "Database error", error: err.message });
      }
      res.json(data);
    }
  );
};

// =============================================
// GET SINGLE USER
// =============================================
const getSingleUser = (req, res) => {
  const { id } = req.params;

  db.query(
    `SELECT u.*, r.rolename 
     FROM users u
     LEFT JOIN role_assign ra ON u.user_id = ra.user_id
     LEFT JOIN role r ON ra.roleid = r.roleid
     WHERE u.user_id=?`,
    [id],
    (err, data) => {
      if (err) {
        console.error("Get Single User Error:", err);
        return res.status(500).json({ message: "Database error", error: err.message });
      }

      if (data.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(data[0]);
    }
  );
};

// =============================================
// UPDATE PROFILE
// =============================================
const updateProfile = (req, res) => {
  const { id } = req.params;
  const { username, useremail, phone } = req.body;

  if (!username || !useremail) {
    return res.status(400).json({ message: "Name & Email required" });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(useremail)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  db.query(
    "UPDATE users SET username=?, useremail=?, phone=? WHERE user_id=?",
    [username, useremail, phone || null, id],
    (err) => {
      if (err) {
        console.error("Update Profile Error:", err);
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({ message: "Email already in use" });
        }
        return res.status(500).json({ message: "Database error", error: err.message });
      }

      // Notification
      db.query(
        "INSERT INTO notifications (user_id, message, is_read, is_new) VALUES (?, ?, 0, 1)",
        [id, "Profile updated"],
        (err, result) => {
          if (!err) {
            const io = req.app.get("io");
            if (io) {
              io.emit("new_notification", {
                id: result.insertId,
                user_id: id,
                message: "Profile updated",
                created_at: new Date(),
                is_read: 0,
                is_new: 1
              });
            }
          }
        }
      );

      res.json({ message: "Profile Updated" });
    }
  );
};

// =============================================
// CHANGE PASSWORD
// =============================================
const changePassword = (req, res) => {
  const { id } = req.params;
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return res.status(400).json({ message: "Both passwords required" });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  db.query(
    "SELECT password FROM users WHERE user_id=?",
    [id],
    async (err, data) => {
      if (err) {
        console.error("Change Password Error - Fetch:", err);
        return res.status(500).json({ message: "Database error", error: err.message });
      }

      if (data.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      const user = data[0];
      const check = await bcrypt.compare(oldPassword, user.password);

      if (!check) {
        return res.status(400).json({ message: "Old password incorrect" });
      }

      const hash = await bcrypt.hash(newPassword, 10);

      db.query(
        "UPDATE users SET password=? WHERE user_id=?",
        [hash, id],
        (err) => {
          if (err) {
            console.error("Change Password Error - Update:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
          }

          // Notification
          db.query(
            "INSERT INTO notifications (user_id, message, is_read, is_new) VALUES (?, ?, 0, 1)",
            [id, "Password changed"],
            (err, result) => {
              if (!err) {
                const io = req.app.get("io");
                if (io) {
                  io.emit("new_notification", {
                    id: result.insertId,
                    user_id: id,
                    message: "Password changed",
                    created_at: new Date(),
                    is_read: 0,
                    is_new: 1
                  });
                }
              }
            }
          );

          res.json({ message: "Password changed successfully" });
        }
      );
    }
  );
};

// =============================================
// UPLOAD PHOTO
// =============================================
const uploadAdminPhoto = (req, res) => {
  try {
    const { id } = req.params;
    
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a valid image" });
    }

    const photo = req.file.filename;

    db.query(
      "UPDATE users SET photo=? WHERE user_id=?",
      [photo, id],
      (err) => {
        if (err) {
          console.error("Upload Photo Error:", err);
          return res.status(500).json({ message: "Database error", error: err.message });
        }

        // Notification
        db.query(
          "INSERT INTO notifications (user_id, message, is_read, is_new) VALUES (?, ?, 0, 1)",
          [id, "Profile photo updated"],
          (err, result) => {
            if (!err) {
              const io = req.app.get("io");
              if (io) {
                io.emit("new_notification", {
                  id: result.insertId,
                  user_id: id,
                  message: "Profile photo updated",
                  created_at: new Date(),
                  is_read: 0,
                  is_new: 1
                });
              }
            }
          }
        );

        res.json({
          message: "Photo uploaded successfully",
          photo
        });
      }
    );
  } catch (err) {
    console.error("Upload Photo Error - Server:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// =============================================
// DELETE USER
// =============================================
const deleteUser = (req, res) => {
  const { id } = req.params;

  // Delete related records in order
  db.query("DELETE FROM role_assign WHERE user_id=?", [id], (err) => {
    if (err) console.error("Delete role_assign error:", err);

    db.query("DELETE FROM notifications WHERE user_id=?", [id], (err) => {
      if (err) console.error("Delete notifications error:", err);

      db.query("DELETE FROM teacher_details WHERE user_id=?", [id], (err) => {
        if (err) console.error("Delete teacher_details error:", err);

        db.query("DELETE FROM student_details WHERE user_id=?", [id], (err) => {
          if (err) console.error("Delete student_details error:", err);

          db.query("DELETE FROM users WHERE user_id=?", [id], (err) => {
            if (err) {
              console.error("Delete User Error:", err);
              return res.status(500).json({ message: "Database error", error: err.message });
            }
            res.json({ message: "User Deleted" });
          });
        });
      });
    });
  });
};

// =============================================
// UPDATE STATUS
// =============================================
const updateStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  db.query(
    "UPDATE users SET status=? WHERE user_id=?",
    [status, id],
    (err) => {
      if (err) {
        console.error("Update Status Error:", err);
        return res.status(500).json({ message: "Database error", error: err.message });
      }

      const message = status === 1 ? "Account activated" : "Account deactivated";
      db.query(
        "INSERT INTO notifications (user_id, message, is_read, is_new) VALUES (?, ?, 0, 1)",
        [id, message],
        (err, result) => {
          if (!err) {
            const io = req.app.get("io");
            if (io) {
              io.emit("new_notification", {
                id: result.insertId,
                user_id: id,
                message,
                created_at: new Date(),
                is_read: 0,
                is_new: 1
              });
            }
          }
        }
      );

      res.json({ message: "Status Updated" });
    }
  );
};

// =============================================
// GET NOTIFICATIONS
// =============================================
const getNotifications = (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 50",
    [id],
    (err, data) => {
      if (err) {
        console.error("Get Notifications Error:", err);
        return res.status(500).json({ message: "Database error", error: err.message });
      }
      res.json(data);
    }
  );
};

// =============================================
// MARK AS READ
// =============================================
const markASRead = (req, res) => {
  const { id } = req.params;

  db.query(
    "UPDATE notifications SET is_new = 0, is_read = 1 WHERE id = ?",
    [id],
    (err) => {
      if (err) {
        console.error("Mark as Read Error:", err);
        return res.status(500).json({ message: "Database error", error: err.message });
      }
      res.json({ message: "Marked as read" });
    }
  );
};

// =============================================
// APPROVE USER
// =============================================
const approveUser = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  db.query(
    "UPDATE teacher_details SET status=? WHERE user_id=?",
    [status, id],
    (err) => {
      if (err) {
        console.error("Approve User Error:", err);
        return res.status(500).json({ message: "Database error", error: err.message });
      }

      if (status === "approved") {
        db.query(
          "UPDATE users SET status=1 WHERE user_id=?",
          [id],
          (err) => {
            if (err) console.error("Update user status error:", err);
          }
        );
      }

      db.query(
        "INSERT INTO notifications (user_id, message, is_read, is_new) VALUES (?, ?, 0, 1)",
        [id, `Your account has been ${status}`],
        (err, result) => {
          if (!err) {
            const io = req.app.get("io");
            if (io) {
              io.emit("new_notification", {
                id: result.insertId,
                user_id: id,
                message: `Your account has been ${status}`,
                created_at: new Date(),
                is_read: 0,
                is_new: 1
              });
            }
          }
        }
      );

      res.json({ message: "Updated Successfully" });
    }
  );
};

// =============================================
// GET TEACHER FORM
// =============================================
const getTeacherForm = (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT * FROM teacher_details WHERE user_id=? ORDER BY id DESC LIMIT 1",
    [id],
    (err, result) => {
      if (err) {
        console.error("Get Teacher Form Error:", err);
        return res.status(500).json({ message: "Database error", error: err.message });
      }

      if (result.length === 0) {
        return res.json(null);
      }

      res.json(result[0]);
    }
  );
};

// =============================================
// GET PENDING STUDENT FORMS
// =============================================
const getPendingStudentForms = (req, res) => {
    db.query(
        "SELECT * FROM student_details WHERE status = 'pending' ORDER BY created_at DESC",
        (err, result) => {
            if (err) {
                console.error("Error fetching pending students:", err);
                return res.status(500).json({ message: "Database error", error: err.message });
            }
            res.json(result || []);
        }
    );
};

// =============================================
// GET PENDING TEACHER FORMS
// =============================================
const getPendingTeacherForms = (req, res) => {
    db.query(
        "SELECT * FROM teacher_details WHERE status = 'pending' ORDER BY created_at DESC",
        (err, result) => {
            if (err) {
                console.error("Error fetching pending teachers:", err);
                return res.status(500).json({ message: "Database error", error: err.message });
            }
            res.json(result || []);
        }
    );
};

// =============================================
// APPROVE STUDENT FORM
// =============================================
const approveStudentForm = (req, res) => {
    const { user_id } = req.params;
    
    db.query(
        "UPDATE student_details SET status = 'approved' WHERE user_id = ?",
        [user_id],
        (err) => {
            if (err) {
                console.error("Approve student error:", err);
                return res.status(500).json({ message: "Database error", error: err.message });
            }
            
            // Get student details for inserting into students table
            db.query(
                "SELECT * FROM student_details WHERE user_id = ?",
                [user_id],
                (err, details) => {
                    if (err || details.length === 0) {
                        console.error("Get student details error:", err);
                    } else {
                        const d = details[0];
                        
                        // Generate student_id
                        db.query(
                            "SELECT student_id FROM students ORDER BY CAST(SUBSTRING(student_id,2) AS UNSIGNED) DESC LIMIT 1",
                            (err, idResult) => {
                                let student_id = "S1";
                                if (!err && idResult.length > 0) {
                                    student_id = "S" + (parseInt(idResult[0].student_id.replace("S", "")) + 1);
                                }

                                // Insert into students table
                                db.query(
                                    `INSERT INTO students (student_id, name, email, phone, gender, dob, class_id, address, guardian_name, guardian_phone) 
                                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                                    [student_id, d.name, d.email, d.phone, d.gender, d.dob, d.class, d.address, d.parent_name, d.parent_phone],
                                    (err) => {
                                        if (err) console.log("Error inserting student:", err.message);
                                    }
                                );
                            }
                        );
                    }
                }
            );
            
            // Notification
            db.query(
                "INSERT INTO notifications (user_id, message, is_read, is_new) VALUES (?, ?, 0, 1)",
                [user_id, "Your student account has been approved!"]
            );
            
            res.json({ message: "Student approved successfully" });
        }
    );
};

// =============================================
// APPROVE TEACHER FORM
// =============================================
const approveTeacherForm = (req, res) => {
    const { user_id } = req.params;
    
    db.query(
        "UPDATE teacher_details SET status = 'approved' WHERE user_id = ?",
        [user_id],
        (err) => {
            if (err) {
                console.error("Approve teacher error:", err);
                return res.status(500).json({ message: "Database error", error: err.message });
            }
            
            // Insert/Update teachers table
            db.query(
                `INSERT INTO teachers (teacher_id, name, subject, qualification, experience, phone, gender, address, dob)
                 SELECT user_id, name, subject, qualification, experience, phone, gender, address, dob
                 FROM teacher_details
                 WHERE user_id = ?
                 ON DUPLICATE KEY UPDATE
                 name = VALUES(name),
                 subject = VALUES(subject),
                 qualification = VALUES(qualification),
                 experience = VALUES(experience)`,
                [user_id],
                (err) => {
                    if (err) console.log("Error inserting teacher:", err.message);
                }
            );
            
            // Notification
            db.query(
                "INSERT INTO notifications (user_id, message, is_read, is_new) VALUES (?, ?, 0, 1)",
                [user_id, "Your teacher account has been approved!"]
            );
            
            res.json({ message: "Teacher approved successfully" });
        }
    );
};

// =============================================
// REJECT FORM (Common)
// =============================================
const rejectForm = (req, res) => {
    const { user_id } = req.params;
    const { type } = req.body;
    
    const table = type === 'teacher' ? 'teacher_details' : 'student_details';
    
    db.query(
        `UPDATE ${table} SET status = 'rejected' WHERE user_id = ?`,
        [user_id],
        (err) => {
            if (err) {
                console.error("Reject form error:", err);
                return res.status(500).json({ message: "Database error", error: err.message });
            }
            
            // Notification
            db.query(
                "INSERT INTO notifications (user_id, message, is_read, is_new) VALUES (?, ?, 0, 1)",
                [user_id, `Your ${type} application was rejected. Please contact administration.`]
            );
            
            res.json({ message: `${type} rejected successfully` });
        }
    );
};

// =============================================
// EXPORT ALL
// =============================================
module.exports = {signup,login,getUsers,deleteUser,updateStatus,uploadAdminPhoto,getSingleUser,updateProfile,changePassword,getNotifications,markASRead,approveUser,getTeacherForm,getPendingStudentForms,getPendingTeacherForms,approveStudentForm,approveTeacherForm,rejectForm};