const db = require("../../Model/dbConnect");

// ADD Subject
exports.addSubject = (req, res) => {
    const { class_id, subject_name } = req.body;

    if (!class_id || !subject_name) {
        return res.status(400).send({ 
            message: "Class ID and Subject Name are required" 
        });
    }

    db.query(
        "INSERT INTO subjects (class_id, subject_name) VALUES (?, ?)",
        [class_id, subject_name],
        (err, result) => {
            if (err) {
                console.log("Error adding subject:", err);
                return res.status(500).send(err);
            }
            res.status(201).send({ 
                message: "Subject added successfully",
                subject_id: result.insertId 
            });
        }
    );
};

// GET Subjects by Class ID
exports.getSubjectsByClass = (req, res) => {
    const { class_id } = req.params;

    console.log("Fetching subjects for class:", class_id);

    db.query(
        "SELECT * FROM subjects WHERE class_id = ? ORDER BY subject_name",
        [class_id],
        (err, result) => {
            if (err) {
                console.log("Error fetching subjects:", err);
                return res.status(500).send(err);
            }
            
            console.log(`Found ${result.length} subjects for class ${class_id}`);
            res.send(result);
        }
    );
};

// GET All Subjects (Optional - agar globally chahiye)
exports.getAllSubjects = (req, res) => {
    db.query(
        "SELECT s.*, c.class_name FROM subjects s LEFT JOIN classes c ON s.class_id = c.class_id ORDER BY c.class_name, s.subject_name",
        (err, result) => {
            if (err) {
                console.log("Error fetching all subjects:", err);
                return res.status(500).send(err);
            }
            res.send(result);
        }
    );
};

// DELETE Subject (Optional)
exports.deleteSubject = (req, res) => {
    const { subject_id } = req.params;

    db.query(
        "DELETE FROM subjects WHERE subject_id = ?",
        [subject_id],
        (err) => {
            if (err) {
                console.log("Error deleting subject:", err);
                return res.status(500).send(err);
            }
            res.send({ message: "Subject deleted successfully" });
        }
    );
};

// UPDATE Subject (Optional)
exports.updateSubject = (req, res) => {
    const { subject_id } = req.params;
    const { subject_name } = req.body;

    if (!subject_name) {
        return res.status(400).send({ message: "Subject name is required" });
    }

    db.query(
        "UPDATE subjects SET subject_name = ? WHERE subject_id = ?",
        [subject_name, subject_id],
        (err) => {
            if (err) {
                console.log("Error updating subject:", err);
                return res.status(500).send(err);
            }
            res.send({ message: "Subject updated successfully" });
        }
    );
};