const express = require("express");
const router = express.Router();

const verifyToken = require("../../Middleware/VerifyToken");
const upload = require("../../Middleware/upload");

const {
    signup,
    login,
    getUsers,
    deleteUser,
    updateStatus,
    uploadAdminPhoto,
    getSingleUser,
    updateProfile,
    changePassword,
    getNotifications,
    markASRead,
    approveUser,
    getTeacherForm,
    // 🆕 NEW IMPORTS
    getPendingStudentForms,
    getPendingTeacherForms,
    approveStudentForm,
    approveTeacherForm,
    rejectForm
} = require("../../Controller/User/UserController");


router.post("/signup", signup);
router.post("/login", login);

router.get("/", verifyToken, getUsers);

// 🆕 Admin Approval Routes
router.get("/pending-students", verifyToken, getPendingStudentForms);
router.get("/pending-teachers", verifyToken, getPendingTeacherForms);
router.put("/approve-student/:user_id", verifyToken, approveStudentForm);
router.put("/approve-teacher/:user_id", verifyToken, approveTeacherForm);
router.put("/reject-form/:user_id", verifyToken, rejectForm);

router.get("/notifications/:id", verifyToken, getNotifications);
router.put("/notifications/read/:id", verifyToken, markASRead);

router.put("/change-password/:id", verifyToken, changePassword);
router.put("/status/:id", verifyToken, updateStatus);
router.put("/approve/:id", verifyToken, approveUser);
router.post("/upload/:id", upload.single("photo"), uploadAdminPhoto);

router.get("/teacher/form/:id", verifyToken, getTeacherForm);

router.get("/:id", verifyToken, getSingleUser);
router.put("/:id", verifyToken, updateProfile);
router.delete("/:id", verifyToken, deleteUser);


module.exports = router;