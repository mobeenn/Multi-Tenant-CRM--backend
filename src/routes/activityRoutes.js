import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { getActivityLogs } from "../controllers/activityController.js";

const router = express.Router();

router.use(authMiddleware); // All routes require login

router.get("/", getActivityLogs);

export default router;
