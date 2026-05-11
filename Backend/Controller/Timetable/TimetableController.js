const db = require("../../Model/dbConnect");

// Get timetable by class
const getTimetableByClass = (req, res) => {
    const { class_id } = req.params;
    
    const sql = `
        SELECT t.*, s.subject_name, te.name AS teacher_name
        FROM timetable t
        LEFT JOIN subjects s ON t.subject_id = s.subject_id
        LEFT JOIN teachers te ON t.teacher_id = te.teacher_id
        WHERE t.class_id = ?
        ORDER BY FIELD(t.day, 'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'),
                 t.time_slot
    `;
    
    db.query(sql, [class_id], (err, result) => {
        if (err) {
            console.error("Error fetching timetable:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.json(result || []);
    });
};

// Save timetable for a class
const saveTimetable = (req, res) => {
    const { class_id, entries } = req.body;
    
    if (!class_id || !entries || !entries.length) {
        return res.status(400).json({ message: "Class ID and entries required" });
    }
    
    // First delete existing timetable for this class
    db.query("DELETE FROM timetable WHERE class_id = ?", [class_id], (err) => {
        if (err) {
            console.error("Error deleting old timetable:", err);
            return res.status(500).json({ message: "Database error" });
        }
        
        // Insert new entries
        const values = entries.map(e => [e.class_id || class_id, e.subject_id, e.teacher_id, e.day, e.time_slot]);
        
        const sql = `INSERT INTO timetable (class_id, subject_id, teacher_id, day, time_slot) VALUES ?`;
        
        db.query(sql, [values], (err, result) => {
            if (err) {
                console.error("Error saving timetable:", err);
                return res.status(500).json({ message: "Database error", error: err.message });
            }
            res.json({ message: "Timetable saved successfully", rows: result.affectedRows });
        });
    });
};

// Get all timetables
const getAllTimetables = (req, res) => {
    const sql = `
        SELECT t.*, c.class_name, s.subject_name, te.name AS teacher_name
        FROM timetable t
        JOIN classes c ON t.class_id = c.class_id
        JOIN subjects s ON t.subject_id = s.subject_id
        JOIN teachers te ON t.teacher_id = te.teacher_id
        ORDER BY c.class_name, FIELD(t.day, 'Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'),
                 t.time_slot
    `;
    
    db.query(sql, (err, result) => {
        if (err) {
            console.error("Error fetching timetables:", err);
            return res.status(500).json({ message: "Database error", error: err.message });
        }
        res.json(result || []);
    });
};

module.exports = {
    getTimetableByClass,
    saveTimetable,
    getAllTimetables
};