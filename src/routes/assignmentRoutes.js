import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { assignCustomer } from "../controllers/assignmentController.js";

const router = express.Router();

router.use(authMiddleware); // All routes require login

router.post("/", assignCustomer);

export default router;
