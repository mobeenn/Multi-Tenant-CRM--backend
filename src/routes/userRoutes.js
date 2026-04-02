import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { createUser } from "../controllers/userController.js";

const router = express.Router();

router.post("/", authMiddleware, requireAdmin, createUser);

export default router;
