const router = require("express").Router();
const upload = require("../../Middleware/upload");
const ctrl = require("../../Controller/Assignment/AssignmentController");

router.post("/create", upload.single("file"), ctrl.createAssignment);
router.get("/class/:class_id", ctrl.getAssignmentsByClass);
router.get("/teacher/:teacher_id", ctrl.getAssignmentsByTeacher);
router.delete("/:id", ctrl.deleteAssignment);

module.exports = router;