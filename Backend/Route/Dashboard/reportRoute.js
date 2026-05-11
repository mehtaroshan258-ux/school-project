const express = require("express");
const router = express.Router();

const { getMonthlyReport } = require("../../Controller/Dashboard/ReportController");


router.get("/:month", getMonthlyReport);

module.exports = router;