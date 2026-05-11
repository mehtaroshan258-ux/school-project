const router = require("express").Router();
const {addRole,getRoles} = require("../../Controller/Role/RoleController");

router.get("/",getRoles);
router.post("/add",addRole);

module.exports = router;