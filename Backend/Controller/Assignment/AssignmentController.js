const db = require("../../Model/dbConnect");

// CREATE Assignment
exports.createAssignment = (req, res) => {
    const { class_id, subject_id, teacher_id, title, description, due_date } = req.body;
    const file_path = req.file ? req.file.filename : null;

    if (!class_id || !subject_id || !teacher_id || !title) {
        return res.status(400).json({ message: "Required fields missing" });
    }

    db.query(
        "INSERT INTO assignments (class_id, subject_id, teacher_id, title, description, file_path, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [class_id, subject_id, teacher_id, title, description, file_path, due_date || null],
        (err, result) => {
            if (err) {
                console.log("Error creating assignment:", err);
                return res.status(500).send(err);
            }
            res.status(201).json({ message: "Assignment created", id: result.insertId });
        }
    );
};

// GET Assignments by Class
exports.getAssignmentsByClass = (req, res) => {
    const { class_id } = req.params;
    const { subject_id } = req.query;

    let sql = "SELECT * FROM assignments WHERE class_id = ?";
    let params = [class_id];

    if (subject_id) {
        sql += " AND subject_id = ?";
        params.push(subject_id);
    }

    sql += " ORDER BY created_at DESC";

    db.query(sql, params, (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
};

// GET Assignments by Teacher
exports.getAssignmentsByTeacher = (req, res) => {
    const { teacher_id } = req.params;

    db.query(
        `SELECT a.*, c.class_name, s.subject_name 
         FROM assignments a
         JOIN classes c ON a.class_id = c.class_id
         JOIN subjects s ON a.subject_id = s.subject_id
         WHERE a.teacher_id = ?
         ORDER BY a.created_at DESC`,
        [teacher_id],
        (err, result) => {
            if (err) return res.status(500).send(err);
            res.json(result);
        }
    );
};

// DELETE Assignment
exports.deleteAssignment = (req, res) => {
    const { id } = req.params;

    db.query("DELETE FROM assignments WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Assignment deleted" });
    });
};