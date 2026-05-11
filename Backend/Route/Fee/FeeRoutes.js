const express = require("express");
const router = express.Router();
const { getAllFees, createFee, markFeeAsPaid } = require("../../Controller/Fee/FeeController");

router.get("/all", getAllFees);
router.post("/create", createFee);
router.put("/pay/:fee_id", markFeeAsPaid);

module.exports = router;