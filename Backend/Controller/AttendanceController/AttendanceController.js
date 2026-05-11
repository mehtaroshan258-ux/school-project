const db = require("../../Model/dbConnect");

// ✅ Existing function
const markAttendance = (req, res) => {
  const { class_id, date, students } = req.body;

  const values = students.map(s => [
    s.student_id,
    class_id,
    date,
    s.status
  ]);

  const query = `
    INSERT INTO student_attendance (student_id, class_id, date, status)
    VALUES ?
    ON DUPLICATE KEY UPDATE status = VALUES(status)
  `;

  db.query(query, [values], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: "Attendance Saved ✅" });
  });
};

// 🆕 Get Attendance by Class and Date
const getAttendanceByClass = (req, res) => {
    const { class_id } = req.params;
    const { date } = req.query;
    
    const sql = `
        SELECT student_id, status 
        FROM student_attendance 
        WHERE class_id = ? AND date = ?
    `;
    
    db.query(sql, [class_id, date || new Date().toISOString().split('T')[0]], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result || []);
    });
};

// 🆕 Get Attendance History by Class
const getAttendanceHistory = (req, res) => {
    const { class_id } = req.params;
    
    const sql = `
        SELECT sa.date, sa.status, s.name as student_name, sa.student_id
        FROM student_attendance sa
        JOIN students s ON sa.student_id = s.student_id
        WHERE sa.class_id = ?
        ORDER BY sa.date DESC, s.name
    `;
    
    db.query(sql, [class_id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result || []);
    });
};

// 🆕 Get Today's Attendance Summary
const getTodayAttendance = (req, res) => {
    const sql = `
        SELECT 
            COUNT(DISTINCT student_id) as total_students,
            SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present,
            SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absent
        FROM student_attendance 
        WHERE date = CURDATE()
    `;
    
    db.query(sql, (err, result) => {
        if (err) {
            console.error("Error fetching today's attendance:", err);
            return res.status(500).send(err);
        }
        res.json(result[0] || { total_students: 0, present: 0, absent: 0 });
    });
};

// 🆕 Get Attendance Report
const getAttendanceReport = (req, res) => {
    const { class_id, range } = req.query;
    
    let dateCondition = "";
    if (range === 'week') {
        dateCondition = "AND sa.date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)";
    } else if (range === 'month') {
        dateCondition = "AND sa.date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)";
    }
    
    let sql = `
        SELECT 
            DATE_FORMAT(sa.date, '%a') as date,
            SUM(CASE WHEN sa.status = 'Present' THEN 1 ELSE 0 END) as present,
            SUM(CASE WHEN sa.status = 'Absent' THEN 1 ELSE 0 END) as absent
        FROM student_attendance sa
        WHERE 1=1 ${dateCondition}
    `;
    
    const params = [];
    if (class_id && class_id !== 'all') {
        sql += " AND sa.class_id = ?";
        params.push(class_id);
    }
    
    sql += " GROUP BY sa.date ORDER BY sa.date";
    
    db.query(sql, params, (err, result) => {
        if (err) {
            console.error("Error fetching attendance report:", err);
            return res.status(500).send(err);
        }
        res.json(result || []);
    });
};

module.exports = { 
    markAttendance,
    getAttendanceByClass,
    getAttendanceHistory,
    getTodayAttendance,
    getAttendanceReport
};