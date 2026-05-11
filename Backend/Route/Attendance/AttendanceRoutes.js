const express = require("express");
const router = express.Router();
const { 
    markAttendance,
    getAttendanceByClass,
    getAttendanceHistory,
    getTodayAttendance,
    getAttendanceReport
} = require("../../Controller/AttendanceController/AttendanceController");

// Existing
router.post("/mark", markAttendance);

// 🆕 New Routes
router.get("/class/:class_id", getAttendanceByClass);
router.get("/history/:class_id", getAttendanceHistory);
router.get("/today", getTodayAttendance);
router.get("/report", getAttendanceReport);

module.exports = router;