const express = require("express");
const router = express.Router();
const verifyToken = require("../../Middleware/VerifyToken");
const {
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
} = require("../../Controller/Exam/ExamController");

// Exam CRUD
router.post("/create", verifyToken, createExam);
router.get("/", verifyToken, getAllExams);
router.get("/class/:class_id", verifyToken, getExamsByClass);
router.get("/:id", verifyToken, getExamById);
router.put("/:id", verifyToken, updateExam);
router.delete("/:id", verifyToken, deleteExam);

// Marks Management
router.post("/marks", verifyToken, enterMarks);
router.get("/marks/:exam_id", verifyToken, getStudentMarks);

// Exam Schedule
router.get("/schedule/:exam_id", verifyToken, getExamSchedule);
router.post("/schedule", verifyToken, createExamSchedule);

module.exports = router;