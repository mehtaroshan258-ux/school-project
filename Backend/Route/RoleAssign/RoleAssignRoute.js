const router = require("express").Router();
const {assignRole} = require("../../Controller/RoleAssignController/RoleAssignController");

router.post("/assign",assignRole);

module.exports = router;