const router = require("express").Router();
const verifyToken = require("../../Middleware/VerifyToken");
const {getDashboardStats,getGraphData} = require("../../Controller/Dashboard/DashboardController");


router.get("/stats", verifyToken, getDashboardStats);
router.get("/graph", verifyToken, getGraphData);

module.exports = router;