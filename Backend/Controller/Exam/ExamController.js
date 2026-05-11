const db = require("../../Model/dbConnect");

// Create Exam
const createExam = (req, res) => {
    const { exam_name, class_id, subject_id, exam_date, max_marks } = req.body;
    
    if (!exam_name || !class_id || !exam_date) {
        return res.status(400).json({ message: "Exam name, class, and date required" });
    }

    const sql = `INSERT INTO exams (exam_name, class_id, subject_id, exam_date, max_marks) VALUES (?, ?, ?, ?, ?)`;
    
    db.query(sql, [exam_name, class_id, subject_id || null, exam_date, max_marks || 100], (err, result) => {
        if (err) {
            console.error("Error creating exam:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.status(201).json({ message: "Exam created", exam_id: result.insertId });
    });
};

// Get All Exams - FIXED (No JOIN issues)
const getAllExams = (req, res) => {
    // Simple query without JOINs first
    const sql = `SELECT * FROM exams ORDER BY exam_date DESC`;
    
    db.query(sql, (err, exams) => {
        if (err) {
            console.error("Error fetching exams:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        
        if (!exams || exams.length === 0) {
            return res.json([]);
        }
        
        // Enrich with class_name and subject_name separately
        const enrichedExams = [];
        let pending = exams.length;
        
        exams.forEach((exam, index) => {
            const enriched = { ...exam };
            
            // Get class name
            db.query(`SELECT class_name FROM classes WHERE class_id = ?`, [exam.class_id], (err, classRes) => {
                if (!err && classRes && classRes.length > 0) {
                    enriched.class_name = classRes[0].class_name;
                } else {
                    enriched.class_name = 'Class ' + exam.class_id;
                }
                
                // Get subject name if subject_id exists
                if (exam.subject_id) {
                    db.query(`SELECT subject_name FROM subjects WHERE subject_id = ?`, [exam.subject_id], (err, subjRes) => {
                        if (!err && subjRes && subjRes.length > 0) {
                            enriched.subject_name = subjRes[0].subject_name;
                        } else {
                            enriched.subject_name = 'All Subjects';
                        }
                        enrichedExams[index] = enriched;
                        pending--;
                        if (pending === 0) {
                            res.json(enrichedExams.filter(e => e !== undefined));
                        }
                    });
                } else {
                    enriched.subject_name = 'All Subjects';
                    enrichedExams[index] = enriched;
                    pending--;
                    if (pending === 0) {
                        res.json(enrichedExams.filter(e => e !== undefined));
                    }
                }
            });
        });
    });
};

// Get Exams by Class
const getExamsByClass = (req, res) => {
    const { class_id } = req.params;
    
    const sql = `SELECT * FROM exams WHERE class_id = ? ORDER BY exam_date DESC`;
    
    db.query(sql, [class_id], (err, result) => {
        if (err) {
            console.error("Error fetching exams by class:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.json(result || []);
    });
};

// Get Single Exam
const getExamById = (req, res) => {
    const { id } = req.params;
    
    const sql = `SELECT * FROM exams WHERE exam_id = ?`;
    
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error("Error fetching exam:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        if (result.length === 0) {
            return res.status(404).json({ message: "Exam not found" });
        }
        res.json(result[0]);
    });
};

// Update Exam
const updateExam = (req, res) => {
    const { id } = req.params;
    const { exam_name, class_id, subject_id, exam_date, max_marks } = req.body;
    
    const sql = `UPDATE exams SET exam_name = ?, class_id = ?, subject_id = ?, exam_date = ?, max_marks = ? WHERE exam_id = ?`;
    
    db.query(sql, [exam_name, class_id, subject_id || null, exam_date, max_marks || 100, id], (err) => {
        if (err) {
            console.error("Error updating exam:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.json({ message: "Exam updated successfully" });
    });
};

// Delete Exam
const deleteExam = (req, res) => {
    const { id } = req.params;
    
    db.query("DELETE FROM exams WHERE exam_id = ?", [id], (err) => {
        if (err) {
            console.error("Error deleting exam:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.json({ message: "Exam deleted successfully" });
    });
};

// Enter Marks
const enterMarks = (req, res) => {
    const { marks } = req.body;
    
    if (!marks || !marks.length) {
        return res.status(400).json({ message: "Marks data required" });
    }
    
    const values = marks.map(m => [m.student_id, m.exam_id, m.subject_id, m.marks_obtained]);
    
    const sql = `
        INSERT INTO student_performance (student_id, exam_id, subject_id, marks_obtained) 
        VALUES ?
        ON DUPLICATE KEY UPDATE marks_obtained = VALUES(marks_obtained)
    `;
    
    db.query(sql, [values], (err) => {
        if (err) {
            console.error("Error entering marks:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.json({ message: "Marks saved successfully" });
    });
};

// Get Student Marks for an Exam
const getStudentMarks = (req, res) => {
    const { exam_id } = req.params;
    
    const sql = `
        SELECT sp.*, s.name as student_name, s.student_id
        FROM student_performance sp
        JOIN students s ON sp.student_id = s.student_id
        WHERE sp.exam_id = ?
        ORDER BY s.name
    `;
    
    db.query(sql, [exam_id], (err, result) => {
        if (err) {
            console.error("Error fetching student marks:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.json(result || []);
    });
};

// Get Exam Schedule
const getExamSchedule = (req, res) => {
    const { exam_id } = req.params;
    
    const sql = `
        SELECT es.*, s.subject_name, t.name as invigilator_name
        FROM exam_schedule es
        JOIN subjects s ON es.subject_id = s.subject_id
        LEFT JOIN teachers t ON es.invigilator_id = t.teacher_id
        WHERE es.exam_id = ?
        ORDER BY es.exam_date, es.start_time
    `;
    
    db.query(sql, [exam_id], (err, result) => {
        if (err) {
            console.error("Error fetching exam schedule:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.json(result || []);
    });
};

// Create Exam Schedule
const createExamSchedule = (req, res) => {
    const { exam_id, subject_id, exam_date, start_time, end_time, room_no, invigilator_id } = req.body;
    
    const sql = `
        INSERT INTO exam_schedule (exam_id, subject_id, exam_date, start_time, end_time, room_no, invigilator_id) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
        exam_date = VALUES(exam_date),
        start_time = VALUES(start_time),
        end_time = VALUES(end_time),
        room_no = VALUES(room_no),
        invigilator_id = VALUES(invigilator_id)
    `;
    
    db.query(sql, [exam_id, subject_id, exam_date, start_time, end_time, room_no, invigilator_id], (err) => {
        if (err) {
            console.error("Error creating exam schedule:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.json({ message: "Schedule saved successfully" });
    });
};

module.exports = {
    createExam,
    getAllExams,
    getExamsByClass,
    getExamById,
    updateExam,
    deleteExam,
    enterMarks,
    getStudentMarks,
    getExamSchedule,
    createExamSchedule
};