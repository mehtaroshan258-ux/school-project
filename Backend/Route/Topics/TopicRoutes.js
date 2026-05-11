const express = require("express");
const router = express.Router();
const ctrl = require("../../Controller/Topics/TopicController");

router.post("/add", ctrl.addTopic);
router.get("/syllabus/:syllabus_id", ctrl.getTopics);
router.put("/status/:id", ctrl.updateStatus);

module.exports = router;