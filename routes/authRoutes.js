import express from "express";
import { signup, verifyEmail } from "../controllers/authController.js";
import { login } from "../controllers/loginController.js";   // ✅ naya controller import

const router = express.Router();

router.post("/signup", signup);      // signup request
router.get("/verify", verifyEmail);  // email verify link
router.post("/login", login);   // ✅ login route

export default router;
