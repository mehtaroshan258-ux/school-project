const express = require("express");
const router = express.Router();
const ctrl = require("../../Controller/Subject/SubjectController");

router.post("/", ctrl.addSubject);

router.get("/class/:class_id", ctrl.getSubjectsByClass);

router.get("/all", ctrl.getAllSubjects);

router.put("/:subject_id", ctrl.updateSubject);

router.delete("/:subject_id", ctrl.deleteSubject);

router.get("/", (req, res) => {
    const db = require("../../Model/dbConnect");
    db.query("SELECT * FROM subjects ORDER BY subject_name", (err, result) => {
        if (err) return res.status(500).send(err);
        res.send(result);
    });
});

module.exports = router;