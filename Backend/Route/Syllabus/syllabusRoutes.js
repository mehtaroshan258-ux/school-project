const express = require("express");
const router = require("express").Router();
const ctrl = require("../../Controller/Syllabus/SyllabusController");

router.get("/subject/:subject_id", ctrl.getSyllabusBySubject);
router.get("/topics/:syllabus_id", ctrl.getTopics);
router.post("/add", ctrl.addTopic);

module.exports = router;