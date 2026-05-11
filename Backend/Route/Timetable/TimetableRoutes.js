const express = require("express");
const router = express.Router();
const verifyToken = require("../../Middleware/VerifyToken");
const {
    getTimetableByClass,
    saveTimetable,
    getAllTimetables
} = require("../../Controller/Timetable/TimetableController");

// Get timetable for a specific class
router.get("/class/:class_id", verifyToken, getTimetableByClass);

// Save/update timetable
router.post("/save", verifyToken, saveTimetable);

// Get all timetables
router.get("/all", verifyToken, getAllTimetables);

module.exports = router;