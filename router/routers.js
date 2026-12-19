const express = require("express");
const router = express.Router();
const { signup, login,getAllDetails } = require("../controller/signupandlogincontroller");
const requireAdmin = require("../middleware/requireAdmin");

router.post("/signup", signup);
router.post("/login", login);
router.get("/getalldetails", requireAdmin, getAllDetails);

module.exports = router;