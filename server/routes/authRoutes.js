const express = require("express");
const router = express.Router();
const {register, login, deleteUser } = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");    
const adminOnly = require("../middleware/adminMiddleware");    

router.post("/register",register);
router.post("/login",login);
router.delete("/users/:id", protect, adminOnly, deleteUser);

module.exports = router;