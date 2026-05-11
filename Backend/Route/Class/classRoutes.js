const express = require("express");
const router = express.Router();
const ctrl = require("../../Controller/Class/ClassController");

router.post("/", ctrl.createClass);
router.get("/", ctrl.getClasses);

module.exports = router;